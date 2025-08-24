export declare class JSONataHandler {
    /**
     * Generates a mock data object with random id, name, and value properties.
     *
     * @returns {any} - A mock data object with random id, name, and value.
     *
     * @example
     * const mockData = generateMockDataObject();
     * // Output: { id: 123, name: "MockName45", value: "abc123" }
     */
    private generateMockDataObject;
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
    generateRandomPayload(structure: {
        [key: string]: string;
    }): {
        [key: string]: any;
    };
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
    resolveJSONata(expression: string): string;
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
    private replaceHashWithDollar;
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
    generateExpression(expression: string, getContextAwareDataString: string): string;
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
    private removeQuotesFromValues;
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
    validateJsonata(expression: string, dummyPayload: string): boolean;
}
