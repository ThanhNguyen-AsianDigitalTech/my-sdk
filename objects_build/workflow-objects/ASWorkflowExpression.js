"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASWorkflowExpression = exports.isJsonataExpression = void 0;
const enums_1 = require("../main/enums");
const arazzo_runtime_expression_1 = require("@swaggerexpert/arazzo-runtime-expression");
const enums_2 = require("../main/enums");
const jsonata_1 = __importDefault(require("jsonata"));
// Precompute regexes once
const strLiteralRegex = /^(['"]).*\1$/;
const numLiteralRegex = /^-?\d+(\.\d+)?$/;
const boolNullRegex = /^(true|false|null)$/i;
const operators = ["==", "!=", ">=", "<=", ">", "<"];
function isLiteral(val) {
    const v = val.trim();
    return (strLiteralRegex.test(v) || numLiteralRegex.test(v) || boolNullRegex.test(v));
}
function isValidArazzoRuntimeExpression(expr) {
    if (typeof expr !== "string" || !expr.startsWith("$"))
        return false;
    const parts = expr.split("#");
    // Only one or zero '#' allowed
    if (parts.length > 2)
        return false;
    const mainPart = parts[0];
    const pointerPart = parts[1] ? `#${parts[1]}` : null;
    // Validate main part: $ followed by dot-separated tokens, optional array indices
    const mainRegex = /^\$[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+(\[[0-9]+\])?)*$/;
    if (!mainRegex.test(mainPart))
        return false;
    // If no JSON Pointer part, valid as-is
    if (!pointerPart)
        return true;
    // JSON Pointer part must start with "#/"
    if (!pointerPart.startsWith("#/"))
        return false;
    // Extract JSON Pointer path after "#/"
    const pointerPath = pointerPart.slice(2);
    //  Reject if there's a dot in the pointer path
    if (pointerPath.includes("."))
        return false;
    // Split path tokens - IMPORTANT: empty string tokens indicate invalid path
    const tokens = pointerPath.split("/");
    // Reject empty tokens (which happen if there are consecutive slashes or trailing slash)
    if (tokens.some((token) => token === ""))
        return false;
    // Validate each token against allowed characters per RFC 6901 (including ~0 and ~1 escapes)
    const tokenRegex = /^([a-zA-Z0-9~._\-+%]+|(~0|~1))+$/;
    for (const token of tokens) {
        if (!tokenRegex.test(token)) {
            return false;
        }
    }
    return true;
}
function isRuntimeExpr(val) {
    return (val.startsWith("$") &&
        (0, arazzo_runtime_expression_1.test)(val) &&
        isValidArazzoRuntimeExpression(val));
}
function isJsonataExpression(expr) {
    if (!expr || typeof expr !== "string")
        return false;
    const trimmed = expr.trim();
    // JSONata expressions commonly start with these patterns
    const jsonataPatterns = [
        /^\$\w+\(/,
        /^\$\[/,
        /^\$\*/,
        /^\$\$\w+/,
        /^\w+\s*\{\s*\$?\w+/,
        /\$\w+\s*:=/,
        /\|\s*\$\w+/,
        /\?\s*\(/, // Conditional predicates like ?( 
    ];
    // Check for common JSONata patterns
    if (jsonataPatterns.some(pattern => pattern.test(trimmed))) {
        return true;
    }
    // Check for JSONata functions that don't start with $
    const jsonataFunctions = [
        'exists', 'not', 'count', 'length', 'keys', 'lookup', 'append',
        'sort', 'reverse', 'shuffle', 'distinct', 'zip', 'each', 'map',
        'filter', 'reduce', 'sum', 'max', 'min', 'average', 'join',
        'split', 'substring', 'contains', 'replace', 'trim', 'pad',
        'match', 'eval', 'base64encode', 'base64decode', 'now', 'millis',
        'fromMillis', 'toMillis', 'formatNumber', 'formatBase', 'number',
        'string', 'boolean', 'assert', 'error', 'type', 'sift'
    ];
    // Check if expression uses JSONata functions
    const hasJsonataFunction = jsonataFunctions.some(func => trimmed.includes(`${func}(`) || trimmed.includes(`$${func}(`));
    if (hasJsonataFunction)
        return true;
    // Try to parse as JSONata to validate syntax
    try {
        (0, jsonata_1.default)(trimmed);
        // If it contains JSONata-specific syntax that wouldn't be valid in other expression types
        if (trimmed.includes('~>') || // Function chaining
            trimmed.includes('..') || // Descendant operator  
            trimmed.includes('*') || // Wildcard (if not in quotes)
            trimmed.includes('?') || // Predicate
            trimmed.includes(':=') || // Variable binding
            trimmed.includes('|') || // Transform
            /\[[^\]]*\]/.test(trimmed) // Array/object construction
        ) {
            return true;
        }
    }
    catch (_a) {
        return false;
    }
    return false;
}
exports.isJsonataExpression = isJsonataExpression;
class ASWorkflowExpression {
    constructor(expression = "") {
        this.setExpression(expression);
    }
    getExpression() {
        return this.expression;
    }
    setExpression(expression) {
        this.expression = expression;
        this.expressionType = this.identifyExpressionType(expression);
    }
    getType() {
        return this.expressionType;
    }
    setType(type) {
        this.expressionType = type;
    }
    /**
     * Identifies the expression type based on the Arazzo spec.
     */
    identifyExpressionType(expr, context) {
        if (!expr)
            return "";
        if (typeof expr !== "string") {
            return "";
        }
        const trimmed = expr.trim();
        // 1. Literal check
        if (isLiteral(trimmed))
            return enums_1.ASWorkflowExpressionTypeEnum.LITERAL;
        // 2. Operator condition? "$foo == 'bar'" etc.
        for (const op of operators) {
            if (trimmed.includes(op)) {
                const [left, right] = trimmed.split(op).map((s) => s.trim());
                if ((left.startsWith("$") && !isRuntimeExpr(left)) ||
                    (right.startsWith("$") && !isRuntimeExpr(right))) {
                    throw new Error(`Invalid runtime expression: ${left.startsWith("$") ? left : right}`);
                }
                if ((!left.startsWith("$") && !isLiteral(left)) ||
                    (!right.startsWith("$") && !isLiteral(right))) {
                    throw new Error(`Invalid static literal: ${!left.startsWith("$") ? left : right}`);
                }
                // Condition expressions using #/ are considered JSONPOINTER
                if (left.includes("#/") ||
                    left.startsWith("/") ||
                    right.includes("#/") ||
                    right.startsWith("/")) {
                    return enums_1.ASWorkflowExpressionTypeEnum.JSONPOINTER;
                }
                // Otherwise RUNTIME (simple)
                return enums_1.ASWorkflowExpressionTypeEnum.RUNTIME;
            }
        }
        // 3. Single runtime expressions (Arazzo-style)
        const runtimeTokens = [
            enums_1.ASRuntimeExpressions.STATUS_CODE,
            enums_1.ASRuntimeExpressions.METHOD,
            enums_1.ASRuntimeExpressions.URL,
            `${enums_1.ASRuntimeExpressions.INPUTS}.`,
            `${enums_1.ASRuntimeExpressions.OUTPUTS}.`,
            `${enums_1.ASRuntimeExpressions.STEPS}.`,
            `${enums_1.ASRuntimeExpressions.WORKFLOWS}.`,
            enums_1.ASRuntimeExpressions.REQUEST,
            enums_1.ASRuntimeExpressions.RESPONSE,
        ];
        if ((context === enums_2.ASWorkflowContextType.PARAMETERS ||
            context === enums_2.ASWorkflowContextType.INPUTS ||
            context === enums_2.ASWorkflowContextType.OUTPUTS) &&
            !isRuntimeExpr(expr) &&
            runtimeTokens.some((token) => expr.startsWith(token)) &&
            !expr.startsWith("$env.")) {
            if (expr.includes("#/") || expr.startsWith("/")) {
                throw new Error("Invalid JSON Pointer expression format.");
            }
            else {
                throw new Error("Invalid runtime expression format.");
            }
        }
        if (!isLiteral(expr) &&
            !expr.startsWith("$env.") &&
            (runtimeTokens.some((token) => expr.startsWith(token)) ||
                /^\$\{.*\}$/.test(expr))) {
            if (!isRuntimeExpr(expr))
                throw new Error("Invalid runtime expression format.");
            if (expr.includes("#/") || expr.startsWith("/"))
                return enums_1.ASWorkflowExpressionTypeEnum.JSONPOINTER;
            return enums_1.ASWorkflowExpressionTypeEnum.RUNTIME;
        }
        // 4. JSONPointer (absolute or relative)
        if (expr.includes("#/") || (expr.startsWith("/") && !expr.startsWith("$env."))) {
            if (!isRuntimeExpr(expr))
                throw new Error("Invalid JSON Pointer expression format.");
            return enums_1.ASWorkflowExpressionTypeEnum.JSONPOINTER;
        }
        // 5. JSONata expressions (check before JSONPath since both can start with $)
        if (isJsonataExpression(expr)) {
            try {
                (0, jsonata_1.default)(expr); // Validate JSONata syntax
                return enums_1.ASWorkflowExpressionTypeEnum.JSONATA;
            }
            catch (_a) {
                throw new Error("Invalid JSONata expression syntax.");
            }
        }
        // 6. JSONPath (must start with $ and parse as JSONPath)
        if (expr.startsWith("$") &&
            (context === enums_1.ASValidationContextType.SUCCESS_CRITERIA ||
                context === enums_1.ASValidationContextType.FAILURE_ACTION) &&
            !expr.startsWith("$env.")) {
            try {
                // eslint-disable-next-line @typescript-eslint/no-var-requires
                const { parse } = require("jsonpath-rfc9535");
                parse(expr);
            }
            catch (_b) {
                throw new Error("Invalid JSONPath expression.");
            }
            return enums_1.ASWorkflowExpressionTypeEnum.JSONPATH;
        }
        // 7. Regex fallback
        if (context === enums_1.ASValidationContextType.SUCCESS_CRITERIA ||
            context === enums_1.ASValidationContextType.FAILURE_ACTION) {
            try {
                new RegExp(expr);
                return enums_1.ASWorkflowExpressionTypeEnum.REGEX;
            }
            catch (_c) {
                throw new Error("Invalid regular expression.");
            }
        }
        // If none of the above, return empty string
        return "";
    }
    /**
     * Detects if the given string is a valid Arazzo expression.
     */
    static isArazzoExpression(expression, context) {
        if (!expression)
            return false;
        try {
            ASWorkflowExpression.prototype.identifyExpressionType.call({}, expression, context);
            return true;
        }
        catch (err) {
            return {
                success: false,
                error: err instanceof Error ? err.message : String(err),
            };
        }
    }
}
exports.ASWorkflowExpression = ASWorkflowExpression;
