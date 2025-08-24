"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASDataMappingValidator = void 0;
const _1 = require(".");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ExpressionHandler_1 = require("./ExpressionHandler");
const enums_1 = require("./main/enums");
class ASDataMappingValidator {
    constructor() {
        this.screenRefs = [];
        this.extractVariables = (expression) => {
            // Regular expression to match variables prefixed with '$'
            const variablePattern = /\$[a-zA-Z0-9_.]+/g;
            // Find all matches in the expression
            const matches = expression.match(variablePattern);
            // Return unique variables (removing duplicates)
            return matches ? Array.from(new Set(matches)) : [];
        };
        this.identifyDataMappingType = (definition) => {
            // Check if the string is wrapped with ${}
            if (definition.startsWith("${") && definition.endsWith("}")) {
                return enums_1.DataMappingTypes.EXPRESSION;
            }
            // Check if the string starts with $
            if (definition.startsWith("$")) {
                return enums_1.DataMappingTypes.DEFINITION;
            }
            // If none of the above, return 'Unknown' or any other default type
            return enums_1.DataMappingTypes.UNKNOWN;
        };
    }
    setData(attribute, value, attributeValidationContext, screenRef, event) {
        this.attribute = attribute;
        this.value = value;
        this.attributeValidationContext = attributeValidationContext;
        if (screenRef) {
            this.screenRefs = screenRef;
        }
        if (event) {
            this.event = event;
        }
    }
    validateDataMapping(attribute, value, attributeValidationContext, screenRef, event) {
        this.setData(attribute, value, attributeValidationContext, screenRef, event);
        if (this.attributeValidationContext ===
            enums_1.AttributeValidateTypes.WORKFLOW_INPUTS &&
            !this.event) {
            throw new Error(ErrorConstants_1.ERROR_MESSAGES.VALIDATE_WF_INPUTS_DT_MP);
        }
        this.validateAttribute();
        this.validateValue(this.value);
    }
    validateAttribute() {
        if (_1.AppStudioSDK.getAppState() !== enums_1.ASStateTypes.INITIALIZED ||
            _1.AppStudioSDK.getAppState() !== enums_1.ASStateTypes.PARTIALLY_LOADED) {
            switch (this.attributeValidationContext) {
                case enums_1.AttributeValidateTypes.WIDGET:
                    this.validateWidget();
                    break;
                case enums_1.AttributeValidateTypes.WORKFLOW_INPUTS:
                    this.validateWorkflowInputs();
                    break;
                case enums_1.AttributeValidateTypes.SCREEN_PARAMS:
                    this.validateScreenParams();
                    break;
            }
        }
    }
    validateWidget() {
        const widgetNotFound = this.screenRefs.some((screen) => {
            return !screen.getWidgetList().isItemExist(this.attribute);
        });
        if (widgetNotFound) {
            throw new Error(ErrorConstants_1.ERROR_MESSAGES.WIDGET_NT_FOUND.replace("${name}", this.attribute));
        }
    }
    validateWorkflowInputs() {
        const eventHandler = this.event.getEventHandler();
        if (eventHandler instanceof _1.ASAppWorkflow) {
            const workflow = eventHandler.getWorkflow();
            const userInputs = workflow.getInputs();
            if (!userInputs.some((input) => input.getName() === this.attribute)) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.DT_MAPPING_ATTRIBUTE_NT_FND.replace("${attribute}", this.attribute).replace("${workflow}", workflow.getName()));
            }
        }
    }
    validateScreenParams() {
        var _a;
        const eventHandler = this.event.getEventHandler();
        if (eventHandler instanceof _1.ASScreen) {
            if (eventHandler.getName() === ((_a = this.screenRefs[0]) === null || _a === void 0 ? void 0 : _a.getName())) {
                this.isWidgetExist(this.attribute);
                return;
            }
            const destinationScreenParams = Array.from(eventHandler.getScreenParams());
            if (!destinationScreenParams.some((param) => param.getName() === this.attribute)) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.SCR_PARAM_NT_FOUND.replace("${param}", this.attribute).replace("${screen}", eventHandler.getName()));
            }
        }
    }
    validateValue(value) {
        if (_1.AppStudioSDK.getAppState() !== enums_1.ASStateTypes.INITIALIZED) {
            const type = this.identifyDataMappingType(value);
            switch (type) {
                case enums_1.DataMappingTypes.DEFINITION:
                    this.handleDefinitionTypes(value);
                    break;
                case enums_1.DataMappingTypes.EXPRESSION:
                    this.handleExpressionTypes(value);
                    break;
            }
        }
    }
    handleDefinitionTypes(value) {
        const rmv$ = value.startsWith("$") ? value.substring(1) : value;
        const valueParts = rmv$.split(".");
        if (valueParts[0] === enums_1.DefinitionValues.FORM) {
            this.isWidgetExist(valueParts[1]);
        }
        else if (valueParts[0] === enums_1.DefinitionValues.SCREEN) {
            for (const screen of this.screenRefs) {
                const screenParams = screen.getScreenParams(); // Retrieve once
                const isScreenParamExist = Array.from(screenParams).some((param) => param.getName() === valueParts[1]);
                if (!isScreenParamExist) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.SCR_PARAM_NT_EXIST.replace("${param}", valueParts[1]));
                }
            }
        }
        else if (valueParts[0] === enums_1.DefinitionValues.COMMON_CONTEXT) {
            this.validateWithGlobalVariableList(valueParts[1]);
        }
        else {
            this.validateWorkflowDataFromVariables(valueParts[0], valueParts[1].replace(/\[\d+\]/, ""));
        }
    }
    handleExpressionTypes(value) {
        const expressionValidator = new ExpressionHandler_1.ExpressionHandler();
        expressionValidator.validateStatement(value);
        // const specialCaseRegex = value.match(/\$\{(.+)\}/);
        const specialCaseMatches = value.match(/#map\(.+?\{.*?\}.*?\)/g);
        if (specialCaseMatches && specialCaseMatches.length > 0) {
            specialCaseMatches.forEach((specialCaseRegex) => {
                if (specialCaseRegex && specialCaseRegex.trim().startsWith("#map")) {
                    const mapContext = specialCaseRegex.match(/#map\(\s*(\$\w[\w\d\.]*)/);
                    if (mapContext &&
                        mapContext[1] &&
                        mapContext[1] !== `$${enums_1.DefinitionValues.FORM}`) {
                        const mapVariable = mapContext[1];
                        this.validateValue(mapVariable);
                    }
                    const extractVariable = /function\(\s*\$(\w+)\s*\)/.exec(specialCaseRegex);
                    const expressionVariable = extractVariable
                        ? extractVariable[1]
                        : "item";
                    const objectMatchPattern = new RegExp(`function\\(\\$${expressionVariable}\\)\\s*\\{\\s*(\\{[\\s\\S]*\\})\\s*\\}`);
                    const objectMatch = specialCaseRegex.match(objectMatchPattern);
                    if (objectMatch && objectMatch[1]) {
                        let functionObject = objectMatch[1];
                        functionObject = functionObject
                            .replace(/'/g, '"')
                            .replace(/(\s*:\s*)\$(\w[\w\d\.]*)/g, '$1"$2"');
                        const jsonStringify = JSON.stringify(functionObject);
                        const convertToObject = JSON.parse(jsonStringify);
                        if (functionObject) {
                            if (mapContext && mapContext[1] === `$${enums_1.DefinitionValues.FORM}`) {
                                for (const key in convertToObject) {
                                    if (convertToObject.hasOwnProperty(key)) {
                                        this.validateValue(convertToObject[key]);
                                    }
                                }
                            }
                            else {
                                for (const key in convertToObject) {
                                    if (convertToObject.hasOwnProperty(key)) {
                                        if (key.includes(`$${enums_1.DefinitionValues.FORM}`)) {
                                            this.validateValue(key);
                                        }
                                    }
                                }
                            }
                        }
                    }
                    // console.log("object match --> ", objectMatch);
                    // if (objectMatch && objectMatch[1]) {
                    //   let functionObject = objectMatch[1];
                    //   functionObject = functionObject
                    //     .replace(/'/g, '"')
                    //     .replace(/(\s*:\s*)\$(\w[\w\d\.]*)/g, '$1"$2"');
                    //   const convertToObject = JSON.parse(functionObject);
                    //   if (functionObject) {
                    //     for (const key in convertToObject) {
                    //       if (convertToObject.hasOwnProperty(key)) {
                    //         this.isWidgetExist(key);
                    //       }
                    //     }
                    //   }
                    // }
                }
            });
        }
        else {
            const variables = this.extractVariables(value);
            if (variables && variables.length > 0) {
                for (const variable of variables) {
                    const removeArrayParts = variable.replace(/\[\d+\]/, "");
                    this.validateValue(removeArrayParts);
                }
            }
        }
    }
    validateWorkflowDataFromVariables(workflow, outputParam) {
        const currentApp = _1.AppStudioSDK.getAppManager().getCurrentApp();
        const isWorkflowExist = currentApp
            .getWorkflowMappingList()
            .isItemExist(workflow);
        if (!isWorkflowExist) {
            throw new Error(ErrorConstants_1.ERROR_MESSAGES.CONTEXT_NT_FOUND.replace("${context}", workflow));
        }
        const isOutputExist = this.checkWorkflowOutputValue(workflow, outputParam);
        if (!isOutputExist) {
            throw new Error(ErrorConstants_1.ERROR_MESSAGES.OUTPUT_PARAM_NT_FOUND.replace("${param}", outputParam));
        }
    }
    checkWorkflowOutputValue(workflowName, value) {
        var _a;
        const currentApp = _1.AppStudioSDK.getAppManager().getCurrentApp();
        const workflow = (_a = currentApp
            .getWorkflowMappingList()
            .getItemByName(workflowName)) === null || _a === void 0 ? void 0 : _a.getWorkflow();
        if (!workflow) {
            return false;
        }
        // Use `.some()` to exit early if a matching output param is found
        return workflow.getOutputs().some((output) => output.getName() === value);
    }
    validateWithGlobalVariableList(variable) {
        const currentApp = _1.AppStudioSDK.getAppManager().getCurrentApp();
        const variableList = currentApp.getVariableList(); // Retrieve once
        const isVariableExist = variableList.getItemByName(variable); // Check existence
        if (!isVariableExist) {
            throw new Error(ErrorConstants_1.ERROR_MESSAGES.GLOBAL_VARIABLE_NOT_FOUND.replace("${variable}", `{${variable}}`));
        }
        if (this.event) {
            const eventHandler = this.event.getEventHandler();
            if (this.event.getEventHandlerType() === "VARIABLE") {
                if (eventHandler instanceof _1.ASVariable) {
                    const destinationVariable = _1.AppStudioSDK.getAppManager()
                        .getCurrentApp()
                        .getVariableList()
                        .getItemByName(variable);
                    if ((destinationVariable === null || destinationVariable === void 0 ? void 0 : destinationVariable.getDataType()) !== eventHandler.getDataType()) {
                        throw new Error(ErrorConstants_1.ERROR_MESSAGES.VARIABLE_DATA_TYPES_NT_MATCH.replace("${source}", eventHandler.getName()).replace("${destination}", destinationVariable === null || destinationVariable === void 0 ? void 0 : destinationVariable.getName()));
                    }
                }
            }
        }
    }
    isWidgetExist(name) {
        for (const screen of this.screenRefs) {
            const widget = screen.getWidgetList().isItemExist(name);
            if (!widget) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.WIDGET_NT_FOUND.replace("${name}", name));
            }
        }
    }
}
exports.ASDataMappingValidator = ASDataMappingValidator;
