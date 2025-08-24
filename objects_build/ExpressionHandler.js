"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpressionHandler = void 0;
const JSONataHandler_1 = require("./JSONataHandler");
const ASFileImporter_1 = require("./main/ASFileImporter");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
class ExpressionHandler {
    /**
     * Initializes a new instance of the ExpressionHandler class.
     * The constructor sets up the JSONataHandler used for expression processing.
     */
    constructor() {
        this.jsonataHandler = new JSONataHandler_1.JSONataHandler();
    }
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
    validateStatement(expression) {
        const dataSources = this.extractDataSources(expression);
        const execExpr = this.getExecExpression(expression);
        const dummyPayload = this.getDummyData(dataSources);
        return this.jsonataHandler.validateJsonata(execExpr, dummyPayload);
    }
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
    getExecExpression(expression) {
        const processedBraces = this.removeBracesIfPresent(expression);
        const dataSources = this.extractDataSources(expression);
        const updatedExpression = this.replaceVariablesInExpression(processedBraces, dataSources);
        const expressionOutput = this.jsonataHandler.resolveJSONata(updatedExpression);
        return expressionOutput;
    }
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
    getContextAwareDataString(values, asApp, withPostAction = false, expression) {
        const result = {};
        values.forEach((value) => {
            var _a;
            // Handle predefined cases like 'form' and 'screen'
            if (value === "form" || value === "screen") {
                result[value] = this.extractSubItems(expression, value);
            }
            else if (value === "global") {
                result[value] = "globalData";
            }
            else {
                // Fetch workflow name based on value
                const wfName = asApp.getWorkflowMappingList().getItemByName(value);
                const wfNameObt = (wfName === null || wfName === void 0 ? void 0 : wfName.getWorkflow().getWorkflowName()) || "";
                // const wfSteps = wfName?.getWorkflow().getWorkflowSteps();
                const workflowOutputs = wfName === null || wfName === void 0 ? void 0 : wfName.getWorkflow().getOutputs();
                if (workflowOutputs && workflowOutputs.length > 0) {
                    // const parameters = wfSteps[wfSteps?.length - 1]
                    //   .getOutput()
                    //   .getParameters();
                    // const parameters = wfName?.getWorkflow().getOutputs() || [];
                    const names = "{" +
                        workflowOutputs
                            .map((param) => param.getOutput().getName())
                            .join(",") +
                        "}";
                    const [wfName, wfOutput, ...rest] = expression.replace(/^\${\$?(.*)}$/, "$1").split(".") || [];
                    if (!!((_a = asApp
                        .getWorkflowMappingList()
                        .getItemByName(wfName)) === null || _a === void 0 ? void 0 : _a.getWorkflow().getWorkflowName()) &&
                        workflowOutputs.find((param) => param.getOutput().getName() === wfOutput) &&
                        rest &&
                        rest.length > 0) {
                        result[value] = `{ ${workflowOutputs
                            .map((param) => param.getOutput().getName() +
                            ": " +
                            param.getOutput().getName())
                            .join(" ,")} }`;
                    }
                    else if (withPostAction) {
                        // Generate the required string with JSON.parse and JSON.stringify
                        // result[
                        //   value
                        // ] = `JSON.parse(JSON.stringify(${this.getModifiedWorkflowName(
                        //   wfNameObt
                        // )}.${workflowOutputs.map((param) => param.getOutput().getName()).join(",")}))`;
                        result[value] = `{ ${workflowOutputs
                            .map((param) => param.getOutput().getName() +
                            ": " +
                            this.getModifiedWorkflowName(wfNameObt) +
                            "." +
                            param.getOutput().getName())
                            .join(" ,")} }`;
                    }
                    else {
                        // Use the original logic
                        result[value] = names;
                    }
                }
                else {
                    result[value] = "{}";
                }
            }
        });
        return JSON.stringify(result);
    }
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
    extractSubItems(inputString, target) {
        // Define regex pattern to capture sub-items for the specified target parameter
        const pattern = new RegExp(`\\$${target}\\.([a-zA-Z_]\\w*)`, "g");
        const subItems = new Set();
        let match;
        while ((match = pattern.exec(inputString)) !== null) {
            subItems.add(match[1]);
        }
        return `{${Array.from(subItems).join(",")}}`;
    }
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
    generateExpression(expression, asApp, withPostAction = false) {
        const processedBraces = this.removeBracesIfPresent(expression);
        const dataSources = this.extractDataSources(processedBraces);
        const contextAwareDataString = this.getContextAwareDataString(dataSources, asApp, withPostAction, expression);
        return this.jsonataHandler.generateExpression(this.getExecExpression(expression), contextAwareDataString);
    }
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
    getDummyData(dataSources) {
        const generatePayloadStructure = this.generatePayloadStructure(dataSources);
        const randomPayload = this.jsonataHandler.generateRandomPayload(generatePayloadStructure);
        return randomPayload;
    }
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
    removeBracesIfPresent(input) {
        if (input.startsWith("${") && input.endsWith("}")) {
            return input.substring(2, input.length - 1);
        }
        return input;
    }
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
    extractDataSources(expression) {
        const variablePattern = /\$([a-zA-Z0-9_]+)/g;
        const variables = new Set();
        let match;
        while ((match = variablePattern.exec(expression)) !== null) {
            variables.add(match[1]);
        }
        return Array.from(variables);
    }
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
    replaceVariablesInExpression(expression, values) {
        values.forEach((value) => {
            /* this will match the pattern where value will similar to $context, $form etc
                  $value
                  $value.propertyName
                  $value[0]
                  $value[someKey] */
            const regex = new RegExp(`\\$${value}(\\.[a-zA-Z0-9_]+|\\[[^\\]]+\\])?`, "g");
            expression = expression.replace(regex, (match, p2) => {
                return `$.${value}${p2 || ""}`;
            });
        });
        return expression;
    }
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
    generatePayloadStructure(keysArray) {
        const combinedData = {};
        keysArray.forEach((key) => {
            combinedData[key] = `$${key}`;
        });
        return combinedData;
    }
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
    getContextData(expression) {
        const mapPattern = /\$\{#map\(([^,]+),\s*function/;
        const match = mapPattern.exec(expression);
        return match ? match[1].trim() : "";
    }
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
    getDataMapping(expression) {
        const mapPattern = /\{([^}]+)\}/g;
        const keyValuePattern = /'([^']+)':\s*(?:'[^']*'|[\w\d]+\.\w+|\$[\w\d]+\.\w+|'.*?'&\$[\w\d]+\.\w+)/g;
        const conditionalPattern = /'([^']+)':\s*(?:'[^']*'|[\w\d]+\.\w+|\$[\w\d]+\.\w+|'.*?'&\$[\w\d]+\.\w+).*?(\{\s*'([^']+)':\s*(?:'[^']*'|[\w\d]+\.\w+)\s*\})?/;
        const result = {};
        // Match and process each inner object structure
        let match;
        while ((match = mapPattern.exec(expression)) !== null) {
            const innerObject = match[1];
            // Handle key-value pairs within this object
            let keyValueMatch;
            while ((keyValueMatch = keyValuePattern.exec(innerObject)) !== null) {
                const [, key] = keyValueMatch;
                result[key] = `item.${key}`;
            }
            // Handle conditional structures if present
            const conditionalMatch = innerObject.match(conditionalPattern);
            if (conditionalMatch) {
                const [, condKey, , , condExtraKey] = conditionalMatch;
                result[condKey] = `item.${condKey}`;
                if (condExtraKey) {
                    result[condExtraKey] = `item.${condExtraKey}`;
                }
            }
        }
        return result;
    }
    /**
     * Parses a string containing key-value pairs and converts it into an object.
     *
     * @param input - The string to parse and format.
     * @returns Record<string, any> - The formatted object.
     */
    parseAndFormatObject(input) {
        // Remove the curly braces and single quotes from the string
        const cleanedString = input.replace(/{|}|'/g, "").trim();
        // Split the string into key-value pairs
        const keyValuePairs = cleanedString.split(",").map((pair) => pair.trim());
        // Create an object to hold the result
        const result = {};
        // Iterate over the key-value pairs and add them to the object
        keyValuePairs.forEach((pair) => {
            // eslint-disable-next-line prefer-const
            let [key, value] = pair.split(":").map((part) => part.trim());
            //  // If the value starts with $xxx.xxx, modify it to Item.xxx
            //  if (value.startsWith('$')) {
            //      const parts = value.split('.');
            //      if (parts.length > 1) {
            //          // Use slice to extract parts from index 1 and join them with ?.
            //          // value = `item.${parts.slice(1).join('?.')}`;
            //          value = `item.${key}`;
            //      }
            //  }
            value = `item.${key}`;
            result[key] = value;
        });
        return result;
    }
    getModifiedWorkflowName(input, prefix) {
        const parts = input
            .split("-")
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase());
        const hasPrefixArg = arguments.length > 1; // This checks if prefix was passed (even as undefined)
        const finalPrefix = hasPrefixArg ? prefix !== null && prefix !== void 0 ? prefix : "" : "response";
        const name = hasPrefixArg
            ? parts.join("").charAt(0).toLowerCase() + parts.join("").slice(1) // lowercase first letter
            : parts.join(""); // keep PascalCase
        return finalPrefix + name;
    }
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
    extractKeysInExpression(input) {
        const regex = /'([^']+)'\s*:/g; // Match keys enclosed in single quotes before a colon
        const keys = [];
        let match;
        while ((match = regex.exec(input)) !== null) {
            keys.push(match[1]);
        }
        return keys;
    }
    getExpressionCatalog() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const fileImporter = new ASFileImporter_1.ASFileImporter();
                const res = yield fileImporter.importRemoteFileFromURL(`${AppStudioSDK_1.AppStudioSDK.getStorageBaseUrl()}/jsonata/functions.json`);
                return res.getFileContent();
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(new Error(ErrorConstants_1.ERROR_MESSAGES.CANNOT_GET_EXPRESSION_CATALOG), ErrorConstants_1.Error_Name.GET_EXPRESSION_CATALOG_ERR);
            }
        });
    }
}
exports.ExpressionHandler = ExpressionHandler;
