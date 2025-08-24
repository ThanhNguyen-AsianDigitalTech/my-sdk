"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JSONataHandler = void 0;
const jsonata_1 = __importDefault(require("jsonata"));
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
class JSONataHandler {
    /**
     * Generates a mock data object with random id, name, and value properties.
     *
     * @returns {any} - A mock data object with random id, name, and value.
     *
     * @example
     * const mockData = generateMockDataObject();
     * // Output: { id: 123, name: "MockName45", value: "abc123" }
     */
    generateMockDataObject() {
        return {
            id: Math.floor(Math.random() * 1000),
            name: `MockName${Math.floor(Math.random() * 100)}`,
            value: Math.random().toString(36).substring(7)
        };
    }
    /**
     * Generates a random payload structure based on the provided key-value structure.
     *
     * @param structure - An object representing the structure with keys as data source names.
     * @returns { [key: string]: any } - A payload object with random mock data for each key.
     *
     * @example
     * const randomPayload = generateRandomPayload({ userLogin: "$userLogin" });
     * // Output: { userLogin: { id: 123, name: "MockName45", value: "abc123" } }
     */
    generateRandomPayload(structure) {
        const randomPayload = {};
        for (const key in structure) {
            if (structure.hasOwnProperty(key)) {
                randomPayload[key] = this.generateMockDataObject();
            }
        }
        return randomPayload;
    }
    /**
     * Resolves a JSONata expression by replacing hash symbols (#) with dollar symbols ($).
     *
     * @param expression - The JSONata expression to resolve.
     * @returns {string} - The resolved expression with hash symbols replaced by dollar symbols.
     *
     * @example
     * const resolvedExpression = resolveJSONata("#exists($userLogin.accessToken)");
     * // Output: "$exists($userLogin.accessToken)"
     */
    resolveJSONata(expression) {
        return this.replaceHashWithDollar(expression);
    }
    /**
     * Replaces all occurrences of the hash symbol (#) with the dollar symbol ($) in a string.
     *
     * @param input - The input string to process.
     * @returns {string} - The input string with hash symbols replaced by dollar symbols.
     *
     * @example
     * const replacedString = replaceHashWithDollar("#exists($userLogin.accessToken)");
     * // Output: "$exists($userLogin.accessToken)"
     */
    replaceHashWithDollar(input) {
        //replace all # symbols with $, except when # is enclosed within single quotes ('#') or double quotes ("#")
        return input.replace(/(?<!['"])#(?!['"])/g, '$');
    }
    /**
     * Generates a full JSONata expression by wrapping it with the appropriate evaluation function.
     *
     * @param expression - The JSONata expression to wrap.
     * @param getContextAwareDataString - The context-aware data string to evaluate against.
     * @returns {string} - The wrapped JSONata expression ready for evaluation.
     *
     * @example
     * const fullExpression = generateExpression("$userLogin.accessToken", '{"userLogin": {"id": 1}}');
     * // Output: 'jsonata("$userLogin.accessToken").evaluate({"userLogin": {"id": 1}})'
     */
    generateExpression(expression, getContextAwareDataString) {
        // Check if the expression contains '$map' and wrap with brackets if it does
        const formattedExpression = expression.includes('$map') ? `[${expression}]` : expression;
        return `await jsonata("${formattedExpression}").evaluate(` +
            JSON.stringify(this.removeQuotesFromValues(JSON.parse(getContextAwareDataString))).replace(/(["'])(.*?)\1/g, '$2') +
            ')';
    }
    /**
     * Removes double quotes surrounding values that are enclosed within backticks
     * in the provided object. The method returns a new object with the same keys,
     * but with the values modified to remove double quotes around backtick-enclosed
     * strings. If a value does not meet this criterion, it is returned unchanged.
     *
     * @param {Record<string, any>} input - The input object where keys are strings and values can be of any type.
     * @returns {Record<string, any>} - A new object with the same keys, but with values potentially modified.
     *
     * @example
     * const input = {
     * "userLogin": "${useDigital101DemoPingProxyAuthenticationWfV01}"};
     * const output = JSON.parse(JSON.stringify(removeQuotesFromBacktickValues(input)).replace(/"(`[^`]+`)"/g, '$1'));
     * console.log(output);
     * Expected Output: { userLogin: ${useDigital101DemoPingProxyAuthenticationWfV01} }
     */
    removeQuotesFromValues(input) {
        const result = {};
        for (const key in input) {
            const value = input[key];
            result[key] = value.replace(/"(\{[^}]+\})"/g, '$1');
        }
        return result;
    }
    /**
     * Validates a JSONata expression against a dummy payload.
     *
     * @param expression - The JSONata expression to validate.
     * @param dummyPayload - The dummy payload to evaluate against.
     * @returns {boolean} - Returns true if the expression is valid, throws an error otherwise.
     *
     * @throws Will throw an error if the JSONata expression is invalid.
     *
     * @example
     * const isValid = validateJsonata("$userLogin.accessToken", '{"userLogin": {"id": 1}}');
     * // Output: true
     */
    validateJsonata(expression, dummyPayload) {
        try {
            const compiledExpression = (0, jsonata_1.default)(expression);
            compiledExpression.evaluate(JSON.stringify(dummyPayload));
        }
        catch (err) {
            (0, ErrorHandler_1.throwError)(new Error(`Invalid expression syntax: ${JSON.stringify(err)} `), ErrorConstants_1.Error_Name.ADD_EXPR_ERR);
        }
        return true;
    }
}
exports.JSONataHandler = JSONataHandler;
;
