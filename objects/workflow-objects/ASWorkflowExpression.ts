import {
  ASRuntimeExpressions,
  ASValidationContextType,
  ASWorkflowExpressionTypeEnum,
} from "../main/enums";
import { AS_WORKFLOW_EXPRESSION_TYPE } from "../main/types";
import {
  test as isArazzoRuntime,
} from "@swaggerexpert/arazzo-runtime-expression";
import { ASWorkflowContextType } from "../main/enums";
import jsonata from "jsonata";

// Precompute regexes once
const strLiteralRegex = /^(['"]).*\1$/;
const numLiteralRegex = /^-?\d+(\.\d+)?$/;
const boolNullRegex = /^(true|false|null)$/i;
const operators = ["==", "!=", ">=", "<=", ">", "<"];

function isLiteral(val: string) {
  const v = val.trim();
  return (
    strLiteralRegex.test(v) || numLiteralRegex.test(v) || boolNullRegex.test(v)
  );
}

function isValidArazzoRuntimeExpression(expr: string): boolean {
  if (typeof expr !== "string" || !expr.startsWith("$")) return false;

  const parts = expr.split("#");

  // Only one or zero '#' allowed
  if (parts.length > 2) return false;

  const mainPart = parts[0];
  const pointerPart = parts[1] ? `#${parts[1]}` : null;

  // Validate main part: $ followed by dot-separated tokens, optional array indices
  const mainRegex = /^\$[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+(\[[0-9]+\])?)*$/;

  if (!mainRegex.test(mainPart)) return false;

  // If no JSON Pointer part, valid as-is
  if (!pointerPart) return true;

  // JSON Pointer part must start with "#/"
  if (!pointerPart.startsWith("#/")) return false;

  // Extract JSON Pointer path after "#/"
  const pointerPath = pointerPart.slice(2);
  
  //  Reject if there's a dot in the pointer path
  if (pointerPath.includes(".")) return false;

  // Split path tokens - IMPORTANT: empty string tokens indicate invalid path
  const tokens = pointerPath.split("/");

  // Reject empty tokens (which happen if there are consecutive slashes or trailing slash)
  if (tokens.some((token) => token === "")) return false;

  // Validate each token against allowed characters per RFC 6901 (including ~0 and ~1 escapes)
  const tokenRegex = /^([a-zA-Z0-9~._\-+%]+|(~0|~1))+$/;

  for (const token of tokens) {
    if (!tokenRegex.test(token)) {
      return false;
    }
  }

  return true;
}

function isRuntimeExpr(val: string) {  
  return (
    val.startsWith("$") &&
    isArazzoRuntime(val) &&
    isValidArazzoRuntimeExpression(val)
  );
}

export function isJsonataExpression(expr: string): boolean {
  if (!expr || typeof expr !== "string") return false;
  
  const trimmed = expr.trim();
  
  // JSONata expressions commonly start with these patterns
  const jsonataPatterns = [
    /^\$\w+\(/,           // Functions like $exists(, $map(, $sum(, etc.
    /^\$\[/,              // Array expressions like $[
    /^\$\*/,              // Wildcard expressions like $*
    /^\$\$\w+/,           // Variable bindings like $$var
    /^\w+\s*\{\s*\$?\w+/, // Object constructors like user { $name }
    /\$\w+\s*:=/,         // Variable assignments like $var := 
    /\|\s*\$\w+/,         // Transformations like | $map
    /\?\s*\(/,            // Conditional predicates like ?( 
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
  const hasJsonataFunction = jsonataFunctions.some(func => 
    trimmed.includes(`${func}(`) || trimmed.includes(`$${func}(`)
  );
  
  if (hasJsonataFunction) return true;
  
  // Try to parse as JSONata to validate syntax
  try {
    jsonata(trimmed);
    // If it contains JSONata-specific syntax that wouldn't be valid in other expression types
    if (trimmed.includes('~>') || // Function chaining
        trimmed.includes('..') || // Descendant operator  
        trimmed.includes('*') ||  // Wildcard (if not in quotes)
        trimmed.includes('?') ||  // Predicate
        trimmed.includes(':=') || // Variable binding
        trimmed.includes('|') ||  // Transform
        /\[[^\]]*\]/.test(trimmed) // Array/object construction
    ) {
      return true;
    }
  } catch {
    return false;
  }
  
  return false;
}

export class ASWorkflowExpression {
  protected expression: string;
  protected expressionType: AS_WORKFLOW_EXPRESSION_TYPE | "";

  constructor(expression: string = "") {
    this.setExpression(expression);
  }

  public getExpression(): string {
    return this.expression;
  }

  public setExpression(expression: string): void {
    this.expression = expression;
    this.expressionType = this.identifyExpressionType(expression);
  }

  public getType(): AS_WORKFLOW_EXPRESSION_TYPE | "" {
    return this.expressionType;
  }

  public setType(type: AS_WORKFLOW_EXPRESSION_TYPE | ""): void {
    this.expressionType = type;
  }

  /**
   * Identifies the expression type based on the Arazzo spec.
   */
  private identifyExpressionType(
    expr: string,
    context?: string
  ): AS_WORKFLOW_EXPRESSION_TYPE | "" {
    if (!expr) return "";

    if (typeof expr !== "string") {

       return "";
    }
    
    const trimmed = expr.trim();

    // 1. Literal check
    if (isLiteral(trimmed)) return ASWorkflowExpressionTypeEnum.LITERAL;

    // 2. Operator condition? "$foo == 'bar'" etc.
    for (const op of operators) {
      if (trimmed.includes(op)) {
        const [left, right] = trimmed.split(op).map((s) => s.trim());
        if (
          (left.startsWith("$") && !isRuntimeExpr(left)) ||
          (right.startsWith("$") && !isRuntimeExpr(right))
        ) {
          throw new Error(
            `Invalid runtime expression: ${left.startsWith("$") ? left : right}`
          );
        }
        if (
          (!left.startsWith("$") && !isLiteral(left)) ||
          (!right.startsWith("$") && !isLiteral(right))
        ) {
          throw new Error(
            `Invalid static literal: ${!left.startsWith("$") ? left : right}`
          );
        }
        // Condition expressions using #/ are considered JSONPOINTER
        if (
          left.includes("#/") ||
          left.startsWith("/") ||
          right.includes("#/") ||
          right.startsWith("/")
        ) {
          return ASWorkflowExpressionTypeEnum.JSONPOINTER;
        }
        // Otherwise RUNTIME (simple)
        return ASWorkflowExpressionTypeEnum.RUNTIME;
      }
    }

    // 3. Single runtime expressions (Arazzo-style)
    const runtimeTokens = [
      ASRuntimeExpressions.STATUS_CODE,
      ASRuntimeExpressions.METHOD,
      ASRuntimeExpressions.URL,
      `${ASRuntimeExpressions.INPUTS}.`,
      `${ASRuntimeExpressions.OUTPUTS}.`,
      `${ASRuntimeExpressions.STEPS}.`,
      `${ASRuntimeExpressions.WORKFLOWS}.`,
      ASRuntimeExpressions.REQUEST,
      ASRuntimeExpressions.RESPONSE,
    ];
    
    if (
      (context === ASWorkflowContextType.PARAMETERS ||
        context === ASWorkflowContextType.INPUTS ||
        context === ASWorkflowContextType.OUTPUTS) &&
      !isRuntimeExpr(expr) &&
      runtimeTokens.some((token) => expr.startsWith(token)) &&
      !expr.startsWith("$env.")
    ) {
      if (expr.includes("#/") || expr.startsWith("/")) {
        throw new Error("Invalid JSON Pointer expression format.");
      } else {
        throw new Error("Invalid runtime expression format.");
      }
    }

    if (
      !isLiteral(expr) &&
      !expr.startsWith("$env.") &&
      (runtimeTokens.some((token) => expr.startsWith(token)) ||
        /^\$\{.*\}$/.test(expr))
    ) {
      if (!isRuntimeExpr(expr))
        throw new Error("Invalid runtime expression format.");
      if (expr.includes("#/") || expr.startsWith("/"))
        return ASWorkflowExpressionTypeEnum.JSONPOINTER;
      return ASWorkflowExpressionTypeEnum.RUNTIME;
    }

    // 4. JSONPointer (absolute or relative)
    if (expr.includes("#/") || (expr.startsWith("/") && !expr.startsWith("$env."))) {
      if (!isRuntimeExpr(expr))
        throw new Error("Invalid JSON Pointer expression format.");
      return ASWorkflowExpressionTypeEnum.JSONPOINTER;
    }

    // 5. JSONata expressions (check before JSONPath since both can start with $)
    if (isJsonataExpression(expr)) { 
      try {
        jsonata(expr); // Validate JSONata syntax
        return ASWorkflowExpressionTypeEnum.JSONATA;
      } catch {
        throw new Error("Invalid JSONata expression syntax.");
      }
    }
    
    // 6. JSONPath (must start with $ and parse as JSONPath)
    if (
      expr.startsWith("$") &&
      (context === ASValidationContextType.SUCCESS_CRITERIA ||
        context === ASValidationContextType.FAILURE_ACTION) &&
      !expr.startsWith("$env.")
    ) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { parse } = require("jsonpath-rfc9535");
        parse(expr);
      } catch {
        throw new Error("Invalid JSONPath expression.");
      }
      return ASWorkflowExpressionTypeEnum.JSONPATH;
    }

    // 7. Regex fallback
    if (context === ASValidationContextType.SUCCESS_CRITERIA ||
        context === ASValidationContextType.FAILURE_ACTION) {
      try {
        new RegExp(expr);
        return ASWorkflowExpressionTypeEnum.REGEX;
      } catch {
        throw new Error("Invalid regular expression.");
      }
    }

    // If none of the above, return empty string
    return "";
    
  }
 
  /**
   * Detects if the given string is a valid Arazzo expression.
   */
  public static isArazzoExpression(
    expression: string,
    context: ASWorkflowContextType
  ): boolean | { success: false; error: string } {
    if (!expression) return false; 
    try {
      ASWorkflowExpression.prototype.identifyExpressionType.call(
        {},
        expression,
        context
      );
      return true;
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }
  
}

