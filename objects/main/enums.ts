/* eslint-disable no-unused-vars */
export enum ASEnvironmentType {
  PRODUCTION = "Production",
  STAGING = "Staging",
  DEV = "Development",
}

export enum ASStateTypes {
  INITIALIZED = "INITIALIZED",
  PARTIALLY_LOADED = "PARTIALLY_LOADED",
  LOADED = "FULLY_LOADED",
}

export enum ASAppStateTypes {
  BASE_LOADING = "LOADING",
  SCREEN_LOADING = "SCREEN_LOADING",
  BRANCH_LOADING = "BRANCH_LOADING",
  COMPLETED = "",
}

export enum ASWorkflowInputTypes {
  OBJECT = "object",
  ARRAY = "array",
  STRING = "string",
  NUMBER = "number",
  BOOLEAN = "boolean",
  INTEGER = "integer",
  COMPOSITION = "composition",
}

export enum DataMappingTypes {
  EXPRESSION = "expression",
  DEFINITION = "definition",
  UNKNOWN = "unknown",
}

export enum DefinitionValues {
  FORM = "form",
  SCREEN = "screen",
  COMMON_CONTEXT = "global",
}

export enum AttributeValidateTypes {
  SCREEN = "screen",
  WORKFLOW_INPUTS = "workflowInputs",
  WIDGET = "widget",
  SCREEN_PARAMS = "screenParams",
  NONE = "none",
}

export enum ASEventTypesEnum {
  ON_PRESS = "onPress",
  ON_LOAD = "onLoad",
  ON_FOCUS = "onFocus",
  ON_SUCCESS = "onSuccess",
  ON_ERROR = "onError",
  ON_CLOSE = "onClose",
  ON_CHANGE = "onChange",
}

export enum ASWidgetTypes {
  AS_TAB = "ASTabs",
  AS_TAB_VIEW = "ASTabView",
  AS_FORM = "ASForm",
  AS_CONTAINER = "ASContainer",
  AS_FLOATING_ACTION_BUTTON = "ASFloatingActionButton",
  AS_TEXT = "ASText",
}

export enum ASDataTypeEnum {
  BOOLEAN = "boolean",
  STRING = "string",
  NUMBER = "number",
  CURRENCY = "currency",
  TIME = "time",
  DATETIME = "date time",
  ARRAY = "array",
  OBJECT = "object",
}

export enum ASEventHandlerEnum {
  BRANCH = "BRANCH",
  WORKFLOW = "WORKFLOW",
  SCREEN = "SCREEN",
  NOTIFICATION = "NOTIFICATION",
  SUBMIT = "SUBMIT",
  POPUP = "POPUP",
  VARIABLE = "VARIABLE",
}

export enum ASClientEnvironmentEnum {
  REACT_JS = "ReactJS",
  NODE_JS = "NodeJS",
  UNKNOWN = "UnknownEnvironment",
}

export enum ASLoadOnlyEnums {
  APP_IMAGES = "appImages",
  SPLASH_SCREEN = "splashScreen",
  APP_CONFIG = "appConfig",
  ENVIRONMENTS = "environments",
  NOTIFICATIONS = "notifications",
  VARIABLES = "variableList",
  BRANCHES = "branches",
  BOTTOM_TAB_NAVIGATORS = "bottomTabNavigators",
}

export enum INTypesEnums {
  QUERY = "query",
  PATH = "path",
  BODY = "body",
  HEADER = "header",
  COOKIE = "cookie",
  EXPRESSION = "expression",
}

export enum ASWorkflowActionCriteriaEnums {
  JSONPATH = "jsonpath",
  REGEX = "regex",
}

export enum ASValidationTypesEnums {
  REGEX = "regex",
  REQUIRED = "required",
  MIN = "min",
  MAX = "max",
  EMAIL = "email",
}

export enum ASScreenTemplateEnum {
  SCREEN_TEMPLATE = "ScreenTemplate",
  LAYOUT_TEMPLATE = "LayoutTemplate",
}
 
export enum ASRuntimeExpressions {
  URL = "$url",
  METHOD = "$method",
  STATUS_CODE = "$statusCode",
  INPUTS = "$inputs",
  OUTPUTS = "$outputs",
  STEPS = "$steps",
  WORKFLOWS = "$workflows",
  REQUEST = "$request",
  RESPONSE = "$response",
}

export enum ASWorkflowExpressionTypeEnum {
  RUNTIME = "RUNTIME",
  JSONPATH = "JSONPATH",
  JSONPOINTER = "JSONPOINTER",
  REGEX = "REGEX",
  LITERAL = "LITERAL",
  JSONATA = "JSONATA",
}

export enum ASWorkflowContextType {
  PARAMETERS = "parameters",
  INPUTS = "inputs",
  OUTPUTS = "outputs",
  SUCCESS_CRITERIA = "successCriteria",
  ON_SUCCESS = "onSuccess",
  ON_FAILURE = "onFailure",
}

export enum ASValidationContextType {
  WORKFLOW_OUTPUT = "workflow-output",
  WORKFLOW_OUTPUT_DISPLAY = "workflow output",
  PARAMETERS = "parameters",
  REQUEST_BODY = "requestBody",
  SUCCESS_CRITERIA = "success-criteria",
  FAILURE_ACTION = "failure-action",
}
