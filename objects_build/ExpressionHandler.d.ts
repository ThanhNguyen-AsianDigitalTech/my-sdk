import { ASApp } from "./main/ASApp";
export declare class ExpressionHandler {
    private jsonataHandler;
    /**
     * Initializes a new instance of the ExpressionHandler class.
     * The constructor sets up the JSONataHandler used for expression processing.
     */
    constructor();
    /**
     * Validates a given JSONata expression against a dummy payload.
     *
     * @param expression - The JSONata expression to validate.
     * @returns boolean - Returns true if the expression is valid, false otherwise.
     *
     * @example
     * const isValid = validateStatement("$userLogin.accessToken");
     * // Output: true or false
     */
    validateStatement(expression: string): boolean;
    /**
     * Processes a JSONata expression by removing unnecessary braces and replacing variables.
     *
     * @param expression - The JSONata expression to process.
     * @returns string - Returns the processed expression.
     *
     * @example
     * const execExpr = getExecExpression("${$userLogin.accessToken}");
     * // Output: "$.userLogin.accessToken"
     */
    getExecExpression(expression: string): string;
    /**
     * Generates a context-aware data string based on the provided values and application state.
     *
     * @param values - An array of strings representing data sources (e.g., ['userLogin', 'accountList']).
     * @param asApp - The ASApp instance to retrieve workflow information.
     * @param withPostAction - Boolean parameter to generate the expression different ways based on execusion.
     * @returns { [key: string]: string } - A key-value pair where keys are data source names and values are context-aware strings.
     *
     * @example
     * const contextData = getContextAwareDataString(['form', 'screen'], appInstance);
     * // Output: { form: "{}", screen: "{}" }
     */
    getContextAwareDataString(values: string[], asApp: ASApp, withPostAction: boolean | undefined, expression: string): string;
    /**
     * Extracts unique sub-items based on the specified parameter (`form` or `screen`) from the input string.
     *
     * Example:
     *   Input: '${#exists($screen.id) && (#exists($form.email) || #not(#exists($form.fid)))}', "form"
     *   Output: '{email , fid}'
     *
     * @param {string} inputString - The string to parse for $form or $screen sub-items.
     * @param {string} target - The target parameter (`form` or `screen`) to filter sub-items.
     * @returns {string} - A formatted string of unique sub-items in the form `{item1 , item2 , ...}`.
     */
    private extractSubItems;
    /**
     * Generates a full JSONata expression by incorporating context-aware data strings.
     *
     * @param expression - The JSONata expression to process.
     * @param asApp - The ASApp instance to retrieve workflow information.
     * @returns string - The generated JSONata expression.
     *
     * @example
     * const fullExpression = generateExpression("${$userLogin.accessToken}", appInstance);
     * // Output: "$.userLogin.accessToken"
     */
    generateExpression(expression: string, asApp: ASApp, withPostAction?: boolean): string;
    /**
     * Generates a dummy payload based on the data sources extracted from the expression.
     *
     * @param dataSources - An array of strings representing the data sources (e.g., ['userLogin', 'accountList']).
     * @returns any - A dummy payload structured according to the data sources.
     *
     * @example
     * const dummyData = getDummyData(['userLogin']);
     * // Output: { userLogin: { id: 1, name: "MockName", value: "xyz" } }
     */
    private getDummyData;
    /**
     * Removes enclosing braces ${ } from an expression if present.
     *
     * @param input - The string to process.
     * @returns string - The string without enclosing braces.
     *
     * @example
     * const noBraces = removeBracesIfPresent("${$userLogin.accessToken}");
     * // Output: "$userLogin.accessToken"
     */
    private removeBracesIfPresent;
    /**
     * Extracts data sources (variables) from a JSONata expression.
     *
     * @param expression - The JSONata expression to analyze.
     * @returns string[] - An array of strings representing the data sources (e.g., ['userLogin', 'accountList']).
     *
     * @example
     * const dataSources = extractDataSources("$userLogin.accessToken and $accountList.balance");
     * // Output: ['userLogin', 'accountList']
     */
    extractDataSources(expression: string): string[];
    /**
     * Replaces variables in a JSONata expression with their corresponding context-aware versions.
     *
     * @param expression - The JSONata expression to process.
     * @param values - An array of strings representing the data sources (e.g., ['userLogin', 'accountList']).
     * @param exceptions - An optional array of strings representing keywords where only the first match should be replaced (e.g., ['map', 'sort']).
     * @returns string - The processed expression with variables replaced.
     *
     * @example
     * const replacedExpression = replaceVariablesInExpression("$userLogin.accessToken", ['userLogin']);
     * // Output: "$.userLogin.accessToken"
     */
    private replaceVariablesInExpression;
    /**
     * Generates a payload structure for mock data based on the keys provided.
     *
     * @param keysArray - An array of strings representing the keys for the payload (e.g., ['userLogin', 'accountList']).
     * @returns { [key: string]: string } - A key-value pair where keys are data source names and values are strings representing the mock data.
     *
     * @example
     * const payloadStructure = generatePayloadStructure(['userLogin']);
     * // Output: { userLogin: "$userLogin" }
     */
    private generatePayloadStructure;
    /**
     * Extracts the context data from a JSONata expression by finding the part between `${#map(` and `, function`.
     *
     * @param expression - The JSONata expression to analyze.
     * @returns string - The extracted context data.
     *
     * @example
     * const contextData = getContextData("${#map($e6GetAccountListWfV5.walletDetails, function($account) { { 'amount': $account.amount, 'accountAmountCurrency': $account.accountAmountCurrency} })}");
     * // Output: "$e6GetAccountListWfV5.walletDetails"
     */
    getContextData(expression: string): string;
    /**
     * Extracts the mapping part from a JSONata expression and converts it into an object.
     *
     * @param expression - The JSONata expression to analyze.
     * @returns Record<string, any> - The mapping part of the expression as an object.
     *
     * @example
     * const dataMapping = getDataMapping("${#map($e6GetAccountListWfV5.walletDetails, function($account) { { 'amount': $account.amount, 'accountAmountCurrency': $account.accountAmountCurrency} })}");
     * // Output: { amount: "$account.amount", accountAmountCurrency: "$account.accountAmountCurrency" }
     */
    getDataMapping(expression: string): Record<string, any>;
    /**
     * Parses a string containing key-value pairs and converts it into an object.
     *
     * @param input - The string to parse and format.
     * @returns Record<string, any> - The formatted object.
     */
    private parseAndFormatObject;
    private getModifiedWorkflowName;
    /**
     * Extracts object keys from a structured string containing JavaScript-like object definitions.
     *
     * This function searches the input string for patterns where object keys are defined within single quotes
     * and followed by a colon, then returns an array of the extracted key names.
     *
     * This is useful for parsing expressions with inline JavaScript objects
     * and retrieving specific property names programmatically.
     *
     * @param {string} input - The input string containing JavaScript-like object definitions.
     * @returns {string[]} - An array of extracted key names from the input string.
     *
     * @example
     * // Example input with JavaScript-like object definitions
     * const input = "${#map($e6GetAccountListWfV5.walletDetails, function($wallets) { { 'accountCurrency': $wallets.currency, 'amount': $wallets.availableBalance.amount } })}";
     *
     * // Example usage
     * const result = extractKeys(input);
     * console.log(result); // Output: [ 'accountCurrency', 'amount' ]
     */
    extractKeysInExpression(input: string): string[];
    getExpressionCatalog(): Promise<any>;
}
