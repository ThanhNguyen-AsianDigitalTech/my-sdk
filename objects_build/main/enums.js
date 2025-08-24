"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASValidationContextType = exports.ASWorkflowContextType = exports.ASWorkflowExpressionTypeEnum = exports.ASRuntimeExpressions = exports.ASScreenTemplateEnum = exports.ASValidationTypesEnums = exports.ASWorkflowActionCriteriaEnums = exports.INTypesEnums = exports.ASLoadOnlyEnums = exports.ASClientEnvironmentEnum = exports.ASEventHandlerEnum = exports.ASDataTypeEnum = exports.ASWidgetTypes = exports.ASEventTypesEnum = exports.AttributeValidateTypes = exports.DefinitionValues = exports.DataMappingTypes = exports.ASWorkflowInputTypes = exports.ASAppStateTypes = exports.ASStateTypes = exports.ASEnvironmentType = void 0;
/* eslint-disable no-unused-vars */
var ASEnvironmentType;
(function (ASEnvironmentType) {
    ASEnvironmentType["PRODUCTION"] = "Production";
    ASEnvironmentType["STAGING"] = "Staging";
    ASEnvironmentType["DEV"] = "Development";
})(ASEnvironmentType = exports.ASEnvironmentType || (exports.ASEnvironmentType = {}));
var ASStateTypes;
(function (ASStateTypes) {
    ASStateTypes["INITIALIZED"] = "INITIALIZED";
    ASStateTypes["PARTIALLY_LOADED"] = "PARTIALLY_LOADED";
    ASStateTypes["LOADED"] = "FULLY_LOADED";
})(ASStateTypes = exports.ASStateTypes || (exports.ASStateTypes = {}));
var ASAppStateTypes;
(function (ASAppStateTypes) {
    ASAppStateTypes["BASE_LOADING"] = "LOADING";
    ASAppStateTypes["SCREEN_LOADING"] = "SCREEN_LOADING";
    ASAppStateTypes["BRANCH_LOADING"] = "BRANCH_LOADING";
    ASAppStateTypes["COMPLETED"] = "";
})(ASAppStateTypes = exports.ASAppStateTypes || (exports.ASAppStateTypes = {}));
var ASWorkflowInputTypes;
(function (ASWorkflowInputTypes) {
    ASWorkflowInputTypes["OBJECT"] = "object";
    ASWorkflowInputTypes["ARRAY"] = "array";
    ASWorkflowInputTypes["STRING"] = "string";
    ASWorkflowInputTypes["NUMBER"] = "number";
    ASWorkflowInputTypes["BOOLEAN"] = "boolean";
    ASWorkflowInputTypes["INTEGER"] = "integer";
    ASWorkflowInputTypes["COMPOSITION"] = "composition";
})(ASWorkflowInputTypes = exports.ASWorkflowInputTypes || (exports.ASWorkflowInputTypes = {}));
var DataMappingTypes;
(function (DataMappingTypes) {
    DataMappingTypes["EXPRESSION"] = "expression";
    DataMappingTypes["DEFINITION"] = "definition";
    DataMappingTypes["UNKNOWN"] = "unknown";
})(DataMappingTypes = exports.DataMappingTypes || (exports.DataMappingTypes = {}));
var DefinitionValues;
(function (DefinitionValues) {
    DefinitionValues["FORM"] = "form";
    DefinitionValues["SCREEN"] = "screen";
    DefinitionValues["COMMON_CONTEXT"] = "global";
})(DefinitionValues = exports.DefinitionValues || (exports.DefinitionValues = {}));
var AttributeValidateTypes;
(function (AttributeValidateTypes) {
    AttributeValidateTypes["SCREEN"] = "screen";
    AttributeValidateTypes["WORKFLOW_INPUTS"] = "workflowInputs";
    AttributeValidateTypes["WIDGET"] = "widget";
    AttributeValidateTypes["SCREEN_PARAMS"] = "screenParams";
    AttributeValidateTypes["NONE"] = "none";
})(AttributeValidateTypes = exports.AttributeValidateTypes || (exports.AttributeValidateTypes = {}));
var ASEventTypesEnum;
(function (ASEventTypesEnum) {
    ASEventTypesEnum["ON_PRESS"] = "onPress";
    ASEventTypesEnum["ON_LOAD"] = "onLoad";
    ASEventTypesEnum["ON_FOCUS"] = "onFocus";
    ASEventTypesEnum["ON_SUCCESS"] = "onSuccess";
    ASEventTypesEnum["ON_ERROR"] = "onError";
    ASEventTypesEnum["ON_CLOSE"] = "onClose";
    ASEventTypesEnum["ON_CHANGE"] = "onChange";
})(ASEventTypesEnum = exports.ASEventTypesEnum || (exports.ASEventTypesEnum = {}));
var ASWidgetTypes;
(function (ASWidgetTypes) {
    ASWidgetTypes["AS_TAB"] = "ASTabs";
    ASWidgetTypes["AS_TAB_VIEW"] = "ASTabView";
    ASWidgetTypes["AS_FORM"] = "ASForm";
    ASWidgetTypes["AS_CONTAINER"] = "ASContainer";
    ASWidgetTypes["AS_FLOATING_ACTION_BUTTON"] = "ASFloatingActionButton";
    ASWidgetTypes["AS_TEXT"] = "ASText";
})(ASWidgetTypes = exports.ASWidgetTypes || (exports.ASWidgetTypes = {}));
var ASDataTypeEnum;
(function (ASDataTypeEnum) {
    ASDataTypeEnum["BOOLEAN"] = "boolean";
    ASDataTypeEnum["STRING"] = "string";
    ASDataTypeEnum["NUMBER"] = "number";
    ASDataTypeEnum["CURRENCY"] = "currency";
    ASDataTypeEnum["TIME"] = "time";
    ASDataTypeEnum["DATETIME"] = "date time";
    ASDataTypeEnum["ARRAY"] = "array";
    ASDataTypeEnum["OBJECT"] = "object";
})(ASDataTypeEnum = exports.ASDataTypeEnum || (exports.ASDataTypeEnum = {}));
var ASEventHandlerEnum;
(function (ASEventHandlerEnum) {
    ASEventHandlerEnum["BRANCH"] = "BRANCH";
    ASEventHandlerEnum["WORKFLOW"] = "WORKFLOW";
    ASEventHandlerEnum["SCREEN"] = "SCREEN";
    ASEventHandlerEnum["NOTIFICATION"] = "NOTIFICATION";
    ASEventHandlerEnum["SUBMIT"] = "SUBMIT";
    ASEventHandlerEnum["POPUP"] = "POPUP";
    ASEventHandlerEnum["VARIABLE"] = "VARIABLE";
})(ASEventHandlerEnum = exports.ASEventHandlerEnum || (exports.ASEventHandlerEnum = {}));
var ASClientEnvironmentEnum;
(function (ASClientEnvironmentEnum) {
    ASClientEnvironmentEnum["REACT_JS"] = "ReactJS";
    ASClientEnvironmentEnum["NODE_JS"] = "NodeJS";
    ASClientEnvironmentEnum["UNKNOWN"] = "UnknownEnvironment";
})(ASClientEnvironmentEnum = exports.ASClientEnvironmentEnum || (exports.ASClientEnvironmentEnum = {}));
var ASLoadOnlyEnums;
(function (ASLoadOnlyEnums) {
    ASLoadOnlyEnums["APP_IMAGES"] = "appImages";
    ASLoadOnlyEnums["SPLASH_SCREEN"] = "splashScreen";
    ASLoadOnlyEnums["APP_CONFIG"] = "appConfig";
    ASLoadOnlyEnums["ENVIRONMENTS"] = "environments";
    ASLoadOnlyEnums["NOTIFICATIONS"] = "notifications";
    ASLoadOnlyEnums["VARIABLES"] = "variableList";
    ASLoadOnlyEnums["BRANCHES"] = "branches";
    ASLoadOnlyEnums["BOTTOM_TAB_NAVIGATORS"] = "bottomTabNavigators";
})(ASLoadOnlyEnums = exports.ASLoadOnlyEnums || (exports.ASLoadOnlyEnums = {}));
var INTypesEnums;
(function (INTypesEnums) {
    INTypesEnums["QUERY"] = "query";
    INTypesEnums["PATH"] = "path";
    INTypesEnums["BODY"] = "body";
    INTypesEnums["HEADER"] = "header";
    INTypesEnums["COOKIE"] = "cookie";
    INTypesEnums["EXPRESSION"] = "expression";
})(INTypesEnums = exports.INTypesEnums || (exports.INTypesEnums = {}));
var ASWorkflowActionCriteriaEnums;
(function (ASWorkflowActionCriteriaEnums) {
    ASWorkflowActionCriteriaEnums["JSONPATH"] = "jsonpath";
    ASWorkflowActionCriteriaEnums["REGEX"] = "regex";
})(ASWorkflowActionCriteriaEnums = exports.ASWorkflowActionCriteriaEnums || (exports.ASWorkflowActionCriteriaEnums = {}));
var ASValidationTypesEnums;
(function (ASValidationTypesEnums) {
    ASValidationTypesEnums["REGEX"] = "regex";
    ASValidationTypesEnums["REQUIRED"] = "required";
    ASValidationTypesEnums["MIN"] = "min";
    ASValidationTypesEnums["MAX"] = "max";
    ASValidationTypesEnums["EMAIL"] = "email";
})(ASValidationTypesEnums = exports.ASValidationTypesEnums || (exports.ASValidationTypesEnums = {}));
var ASScreenTemplateEnum;
(function (ASScreenTemplateEnum) {
    ASScreenTemplateEnum["SCREEN_TEMPLATE"] = "ScreenTemplate";
    ASScreenTemplateEnum["LAYOUT_TEMPLATE"] = "LayoutTemplate";
})(ASScreenTemplateEnum = exports.ASScreenTemplateEnum || (exports.ASScreenTemplateEnum = {}));
var ASRuntimeExpressions;
(function (ASRuntimeExpressions) {
    ASRuntimeExpressions["URL"] = "$url";
    ASRuntimeExpressions["METHOD"] = "$method";
    ASRuntimeExpressions["STATUS_CODE"] = "$statusCode";
    ASRuntimeExpressions["INPUTS"] = "$inputs";
    ASRuntimeExpressions["OUTPUTS"] = "$outputs";
    ASRuntimeExpressions["STEPS"] = "$steps";
    ASRuntimeExpressions["WORKFLOWS"] = "$workflows";
    ASRuntimeExpressions["REQUEST"] = "$request";
    ASRuntimeExpressions["RESPONSE"] = "$response";
})(ASRuntimeExpressions = exports.ASRuntimeExpressions || (exports.ASRuntimeExpressions = {}));
var ASWorkflowExpressionTypeEnum;
(function (ASWorkflowExpressionTypeEnum) {
    ASWorkflowExpressionTypeEnum["RUNTIME"] = "RUNTIME";
    ASWorkflowExpressionTypeEnum["JSONPATH"] = "JSONPATH";
    ASWorkflowExpressionTypeEnum["JSONPOINTER"] = "JSONPOINTER";
    ASWorkflowExpressionTypeEnum["REGEX"] = "REGEX";
    ASWorkflowExpressionTypeEnum["LITERAL"] = "LITERAL";
    ASWorkflowExpressionTypeEnum["JSONATA"] = "JSONATA";
})(ASWorkflowExpressionTypeEnum = exports.ASWorkflowExpressionTypeEnum || (exports.ASWorkflowExpressionTypeEnum = {}));
var ASWorkflowContextType;
(function (ASWorkflowContextType) {
    ASWorkflowContextType["PARAMETERS"] = "parameters";
    ASWorkflowContextType["INPUTS"] = "inputs";
    ASWorkflowContextType["OUTPUTS"] = "outputs";
    ASWorkflowContextType["SUCCESS_CRITERIA"] = "successCriteria";
    ASWorkflowContextType["ON_SUCCESS"] = "onSuccess";
    ASWorkflowContextType["ON_FAILURE"] = "onFailure";
})(ASWorkflowContextType = exports.ASWorkflowContextType || (exports.ASWorkflowContextType = {}));
var ASValidationContextType;
(function (ASValidationContextType) {
    ASValidationContextType["WORKFLOW_OUTPUT"] = "workflow-output";
    ASValidationContextType["WORKFLOW_OUTPUT_DISPLAY"] = "workflow output";
    ASValidationContextType["PARAMETERS"] = "parameters";
    ASValidationContextType["REQUEST_BODY"] = "requestBody";
    ASValidationContextType["SUCCESS_CRITERIA"] = "success-criteria";
    ASValidationContextType["FAILURE_ACTION"] = "failure-action";
})(ASValidationContextType = exports.ASValidationContextType || (exports.ASValidationContextType = {}));
