"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Error_Name = exports.ERROR_MESSAGES = void 0;
/* eslint-disable no-unused-vars */
exports.ERROR_MESSAGES = {
    SDK_AUTH_ERR: "Failed to Obtain Authorization Token",
    SDK_API_CLNT_NOT_CONFIGURED: "API client is not configured",
    SPLSH_SCR_TITLE_ERR: "Splash screen title not provided",
    UNKNOWN_ERROR: "unknow error!",
    NAME_SPACES_SPC_CHARACTERS_VIOLATIONS: "The name ${name} is invalid. It cannot contain spaces or special characters.",
    EMPTY_NAME_VIOLATION: "name cannot be empty!",
    SCREEN_ALREADY_TAKEN: "Sorry, '${name}' is already assigned to another screen.",
    BRNCH_FUNCTION_EMPTY: "Need to provide function name if this branch is a function",
    SCR_NOT_FND_BY_ID: "Screen with ID '${id}' not found.",
    SCR_NOT_FND_BY_NME: "Screen with name '${name}' not found.",
    WRKFL_ID_LST_EMPTY: "Unable to attach the workflows: The workflow ID list is empty. Please provide valid workflow IDs to proceed",
    AUTH_CRD_NOT_PROVIDED: "SDK Authentication Credentials are not provided",
    WRKFL_MP_NT_FND: "Workflow mapping not found",
    ENV_DT_NT_FND: "Environment Data not found for given '${env}' type",
    ENV_ATTR_NT_FND: "Attribute not found for given env type.",
    WRKFL_STP_NT_FND: "Workflow step not found",
    PARAMETER_NT_FOUND: "Parameter not found",
    PARAMETER_REF_FORMAT_ERR: "Output parameter ref in incorrect format! '${ref}'",
    WRKFL_NT_FND: "Workflow not found!",
    WRKFL_SCHMA_NAME_VIOLATION: "Schema name is incorrect or not defined '${schema}'",
    WRKFL_LIB_NT_FND: "Workflow library not found!",
    EMPTY_COLOR_TRM_VIOLATION: "color term cannot be empty",
    TRM_SPCES_SPC_CHARACTER_VIOLATION: "term cannot have spaces or special characters!",
    CLR_OBJ_NT_FND: "color object not found!",
    CLR_TRM_ALREADY_EXISTS: "this color term already exists",
    TYPO_NAME_EXISTS: "given typography name already exists",
    THM_NT_FND: "Theme data not found!",
    WDGT_PRP_NT_FND: "Widget property not found!",
    WDGT_PRP_VLUE_INCRCT: "Property value is incorrect. need provide correct value based on property value list",
    WDGT_PRP_VLUE_STR_ERR: "Value for '${property}' must be string!",
    WDGT_PRP_VLUE_NUM_ERR: "Value for '${property}' must be number!",
    WDGT_PRP_VLUE_BOOL_ERR: "Value for '${property}' must be boolean!",
    SPLSH_SCR_ALRDY_DEFIND: "Splash screen is already defined",
    STEP_PARAM_NF: "Parameter Not found!",
    MAP_NAME_NT_FND: "Cannot delete!, Key '${key}' is not found in data mapping ",
    HANDLER_NOT_AVAILABLE: "The request handler type '${handlerType}' with the handler '${handler}' is not available",
    DT_MAPPING_ATTRIBUTE_NT_FND: "Given attribute '${attribute}' not found in '${workflow}' workflow inputs",
    DPLCTE_WRKFL_MP_NAME: "The workflow mapping name '${name}' is already in use. Please choose a different name.",
    DPLCTE_BRNCH_NME: "The branch name '${name}' is already in use. Please choose a different name.",
    FIRST_SCR_ALREADY_DEFINED: "Only one screen in the list can have 'firstScreen' set to true. '${name}' screen already marked as first screen true!",
    CHK_FIRST_SCREEN: "Before starting the build process, please ensure that exactly one screen is marked as the first screen true.",
    SAVE_BEFORE_BUILD: "There is unsaved data. Please save all changes before triggering the build process.",
    WRKFL_INPUT_SCHEMA: "Schema object must be provided if the workflow input type is either 'object' or 'array'.",
    INVALID_SCHEMA_PATH: "Invalid schema path. Please check the provided schema path: '${schemaPath}'.",
    DUPLICATE_WF_INPUT: "This workflow input name is already in use: '${name}'.",
    WIDGET_NT_FOUND: "The specified widget name '${name}' could not be found in the list.",
    SCR_PARAM_NT_EXIST: "The specified screen parameter '${param}' could not be found in the list",
    SCR_PARAM_EXIST: "The specified screen parameter '${param}' already existed",
    CONTEXT_NT_FOUND: "The specified context '${context}' could not be found in the list",
    OUTPUT_PARAM_NT_FOUND: "The specified output parameter '${param}' in context not found.",
    DATA_MAP_VALUE_INCORRECT_FORMAT: "The given data mapping value is in an incorrect format!",
    VALIDATE_WF_INPUTS_DT_MP: "To validate workflow inputs, the attribute needs to provide an ASWorkflowInstance.",
    THEME_ID_NOT_EXIST: "Given theme ID is not exist!",
    SCR_PARAM_NT_FOUND: "Given screen parameter: '${param}' not found in the '${screen}'",
    AS_TAB_ERR: "ASTabs widget can only have ASTabView widgets as its children.",
    VAR_NOT_FOUND: "Given variable ${variable} is not found in the variable list!. please check the variable name or define it under variable list",
    VAR_EXIST: "A Variable named '${variable}' already exist. Please use a different name",
    DATA_TYPE_NT_EXIST: "Please set the ${widget} widget data type before setting the variable ${variable}.",
    DATA_TYPE_NT_MATCH: "${widget} Widget data type and variable ${variable} data type do not match.",
    GLOBAL_VARIABLE_NOT_FOUND: "Given global variable ${variable} couldn't found in the variable list. Please check the variable name.",
    VARIABLE_DATA_TYPES_NT_MATCH: "Variable ${source} and ${destination} data types not match!",
    INVALID_LOAD_ONLY: "Invalid load only key ${key}!",
    DATA_UNDEFINED: "Data is undefined for load only key ${key}",
    INITIALIZER_UNDEFINED: "Initializer undefined for key ${key}",
    WIDGET_CANNOT_HAVE_CHILD: "${widget} cannot contain child widgets",
    DELETE_ID_INCORRECT: "Deletion failed: No item found with ID ${id}. Please check the ID and try again.",
    DELETE_NAME_INCORRECT: "Deletion failed: No item found with the name ${name}. Please check the name and try again.",
    DELETE_MULTIPLE_NAME_CONFLICT: "Deletion failed: Multiple items found with the name ${name}",
    COLOR_CODE_INVALID: "Given color code is invalid!",
    BASE_URL_NT_PROVIDED: "Please provide the base URL for the SDK to function.",
    ACCESS_TKN_NT_PROVIDED: "An access token is required for the SDK to function.",
    BASE_URL_INVALID_PROTOCOL: "INVALID_PROTOCOL: The base URL must use http or https protocol.",
    AUTH_STRATEGY_NT_DEFINED: "Please set the Auth Strategy for the SDK to function",
    API_KEY_NT_DEFINED: "You need to provide an 'X-Api-Key' when the Auth Strategy is 'ApiKey'. Please use setConfigKey() method to set this value",
    CLIENT_KEY_NT_PROVIDED: "You need to provide 'clientKey' and 'clientSecret' when the Auth Strategy is 'ClientIdSecret'. Please use setConfigKey() method to set this value",
    FAILED_TO_FETCH_TOKEN: "Failed to fetch the token",
    AUTH_URL_NT_PROVIDED: "You need to provide Auth URL when Auth Type is 'Bearer'. Please use setAuthorizationUrl() method to set Auth URL",
    UNSUPPORTED_FILE_FORMAT: "Invalid file. The file must contain a valid JSON, YAML, or stringified JSON.",
    INVALID_FILE_CONTENT_TYPE: "Invalid content format. The file must contain a valid JSON object or stringified JSON.",
    INVALID_WF_DATA: "Invalid workflow format. The file must have a 'workflow' attribute as an array",
    SUPPORT_ONLY_ONE_WORKFLOW: "Unsupported workflow format. The file must only contain one workflow definition. \n\nSupport for multiple workflows will be available in a future update.",
    WF_ID_NOT_PROVIDED: "Invalid workflow format. The workflow definition must include a 'workflowId'.",
    INCORRECT_WF_STEP_STRUCTURE: "Invalid workflow format. The workflow must have a 'steps' attribute as an array.",
    INPUT_REF_UNSUPPORTED: "Unsupported workflow 'inputs' object. '$ref' attribute is not currently supported. \n\nSupport for ‘$ref’ in 'inputs' will be available in a future update.",
    INPUT_DECLARED_IN_OBJ: "Unsupported workflow ‘input’ object. The ‘type' attribute should be an object. \n\nSupport for additional structures is being explored.",
    INVALID_WORKFLOW_INPUT: "Invalid type for input '${inputName}', Supported types are '${allowedTypes}'",
    WF_STEP_PARA_MST_ARR: "Invalid workflow format, The 'parameters' field must be defined as an array in step '${step}'",
    WORKFLOW_INPUT_REF_INVALID: "The workflow parameter value '${parameter}' in step '${stepId}' is not defined under workflow inputs.",
    WF_STEP_SUCCESS_ARR: "Invalid workflow format. The '${type}' field must be defined as an array in step '${stepId}'.",
    CRITERIA_TYPE_ARR: "Invalid criteria. The criteria of '${type}' action '${actionName}' must be defined as an array in step '${stepId}'",
    INVALID_STEP_OUTPUT_FORMAT: "Invalid step output format. Please check the '${output}' in step '${stepId}'.",
    OUTPUT_VALUE_START_ERR: "Invalid step output format. The '${output}' in step '${stepId}' must start with '$response'.",
    INVALID_IN_TYPE: "Invalid step output format. The second segment of '${output}' in step '${stepId}' must be one of the following supported types: ${allowedTypes}.",
    INVALID_CRITERIA_TYPE: "Unsupported criteria type. The type of '${type}' action ‘${actionName}’ is invalid. Supported types are  'jsonpath' or 'regex'. \n\nSupport for additional types will be available in a future update.",
    INVALID_CONDITION: "Invalid '${conditionType}' condition '${condition}' in criteria within '${type}' (step '${stepId}').",
    MISSING_INPUT_TYPE: "Invalid workflow input schema. Input '${input}' must have a 'type' attribute.",
    INVALID_INPUT_VALUE: "Invalid workflow input schema. Input '${input}' must be a concrete values such as strings, numbers, arrays, or objects.",
    WF_OUTPUT_STEP_INVALID: "Invalid workflow output format. The '${value}' in the workflow must start with '$steps'.",
    INVALID_WORKFLOW_STEP: "Invalid workflow output format. The step name defined in '${value}' does not exist.",
    STEP_OUTPUT_INCORRECT_IN_WF_OUTPUT: "Invalid workflow output format. The step output '${value}' referenced in '${outputValue}' does not exist.",
    COMPONENT_REFERENCE_NT_SUPPORT: "Unsupported workflow definition. The 'components' attribute is not supported. Update the workflow to use direct or local references. \n\nSupport for 'components' will be available in a future update",
    UNSUPPORTED_SUB_SCHEMA_ERR: "Unsupported workflow input '${input}'. The subschemas 'allOf', 'anyOf', 'oneOf', and 'not' are not supported. \n\nSupport for additional structures will be available in a future update.",
    INVALID_CRITERIA_TYPE_SUCCESS_CRITERIA: "Unsupported criteria type. The type of '${type}' in 'successCriteria' field is invalid. Supported types are  'jsonpath' or 'regex'. \n\nSupport for additional types will be available in a future update.",
    WF_SRC_DESC_ERR: "The ‘sourceDescriptions’ must contain both the ‘name’ and ‘url’ attributes.",
    WF_OPERATION_ID_NT_FND: "The operationId: '${operationId}' was not found in the OpenAPI document specified in sourceDescriptions: '${sourceDescriptionName}'",
    INVALID_OPERATION_PATH: "Invalid ‘operationPath’. Unable to identify the ‘sourceDescription’ from ‘${operationPathValue}’.",
    SRC_DESC_NOT_FOUND: "The ‘sourceDescription’ with the key '${sourceKey}' was not found.",
    INVALID_OPERATION_PATH_ENDPOINT: "Invalid ‘operationPath’. Unable to identify operation path and endpoint from '${operationPathValue}'.",
    INVALID_SRC_DESCRIPTION: "Invalid ‘operationId’. Unable to identify source description.",
    MULTI_WORKFLOW_REF: "Unsupported workflow format. The file must only contain one workflow definition. Please remove the workflow references in step '${stepId}'. \n\nSupport for multiple workflows will be available in a future update.",
    INVALID_PARAMETER_IN_TYPE: "Invalid step parameter format. The 'in' attribute of the parameter '${parameterName}' in step '${stepId}' must be one of the following supported types: ${allowedTypes}.",
    INVALID_STEP_ID: "The object referenced inside goto within '${objectType}' '${target}' was not found. Please verify that '${target}' exists and is correctly defined.",
    CIRCULAR_DEPENDENCY: "Invalid workflow format. The ${objectType} source (${stepId}) and target step ID (${stepId}) are creating a circular dependency.",
    INVALID_VERSION_FILE: "Our platform does not support version '${version}' yet. Please use a supported version.",
    INVALID_ARAZZO_VERSION: "Unsupported Arazzo version: ${version}",
    REQ_ARAZZO: "Arazzo version is required",
    WORKFLOW_REQ_BODY_INPUT_REF_INVALID: "The workflow requestBody value '${parameter}' in step '${stepId}' is not defined under workflow inputs.",
    INVALID_REPLACE_TARGET: "Invalid target: '${target}'. Our platform does not support JSONPath expressions in replacements under requestBody. Please use JSON Pointer (e.g., '/data/attributes/name') instead.",
    INVALID_PARAMETER_STEP_REF: "Invalid workflow output format: The referenced step '${referenceStepId}' value in step '${stepId}' for parameter '${parameter}' was not found. Please verify the reference step ID and try again.",
    INVALID_PARAMETER_STEP_OUTPUT: "Invalid workflow parameter format: The referenced step ID '${referenceStepId}' does not contain an output called '${output}' in step '${stepId}' for parameter '${parameter}'. Please verify the step output.",
    WORKFLOW_REQ_BODY_STEP_REF_INVALID: "Invalid request body defined in step '${stepId}'. The referenced step ID '${refStepId}' was not found.",
    WORKFLOW_REQ_BODY_STEP_OUTPUT_REF_INVALID: "Invalid request body defined in step '${stepId}'. The referenced step ID '${refStepId}' doesn't contain step output called '${output}'.",
    INVALID_STEP_ID_IN_SUCCESS_FAILURE_OBJ: "Invalid stepId: '${stepId}' defined in the '${objectType}' object of the '${originalStep}' step. Please check if the given stepId exists in the workflow steps.",
    CANNOT_GET_SUPPORT_VERSIONS: "Cannot retrieve support version data",
    INVALID_STEP_REF_FORMAT: "Invalid step output reference '${output}' in step '${stepId}' under the '${object}'. Expected format: $steps.<stepId>.outputs.<outputName>. Please check your reference.",
    STEP_REFERENCE_INVALID: "Invalid step reference. The specified step reference '${reference}' data was not found. The step ID '${stepId}' within '${type}' ${key} contains a reference to a non-existent ${stepIdOrOutput}. Please verify the ${stepIdOrOutput} and try again.",
    PATH_PARAMETER_NOT_DEFINED_IN_URL: "The path parameter '${value}' does not exist in the endpoint URL '${url}' in step: '${stepId}'. Please make sure the path parameter is correct and included in the URL path.",
    PLEASE_DEFINE_PATH_PARAMETER: "Please define the parameter object for the path parameter in the endpoint '${endpoint}' within step ID '${stepId}' parameters array.",
    INVALID_REG_EX: "Invalid Regex: The regular expression '${regex}' defined under the '${objectType}' object in the criteria is invalid. Please check the provided regex",
    INVALID_JSON_PATH: "Invalid jsonpath. The jsonpath '${jsonpath}' defined under the '${objectType}' object in the criteria is invalid. Please check the provided jsonpath ",
    STORAGE_BASE_URL_NT_PROVIDED: "Storage base URL is required. Please provide a valid storage base URL to the SDK.",
    INVALID_VALIDATION_RULE: "The given validation rule '${validationRule}' is not supported for this widget '${widget}'.",
    CANNOT_GET_EXPRESSION_CATALOG: "Cannot retrieve Expression Catalog",
    SYSTEM_COLOR_CODE: "The given color theme '${colorTheme}' cannot be deleted. These are platform-defined colors.",
    INVALID_COLOR_TERM: "The given color term is invalid. please check the color term and try again",
    INVALID_APP_ICON: "Invalid file type: only PNG images are allowed. Please check your file and try again.",
    INCORRECT_WORKFLOW_MAPPING_ID: "The specified workflow mapping ID is invalid. Please verify the ID and try again",
    WORKFLOW_MAP_DELETE_ERROR: "An unexpected error occurred while attempting to delete the workflow map '${name}'. Please try again later or contact support if the issue persists.",
    WORKFLOW_EVENT_DATA_MAP_DEPENDENCY: "The '${eventHandler}' event in workflow '${workflowName}' has a dependency in its data mapping",
    SCREEN_DATA_MAP_DEPENDENCY: "The screen '${screenName}' contains a dependency in its data mappings",
    SCREEN_EVENT_DATA_MAP_DEPENDENCY: "The '${handlerType}' event in screen '${screenName}' has a dependency in its data mapping",
    WIDGET_EVENT_DATA_MAP_DEPENDENCY: "The '${eventHandlerType}' event in widget '${widgetName}' on screen '${screenName}' has a dependency in its data mapping",
    PROPERTY_LABEL_DEPENDENCY: "The 'label' property of widget '${widgetName' on screen '${screenName}' has a dependency",
    EXPRESSION_DATA_MAP_DEPENDENCY: "An expression in branch '${branchName}' contains a dependency",
    INCORRECT_VARIABLE_ID: "The specified variable ID is invalid. Please verify the ID and try again",
    WIDGET_VARIABLE_DEPENDENCY: "The '${widgetName' on screen '${screenName}' has a dependency with this variable",
    VARIABLE_DELETE_ERROR: "An unexpected error occurred while attempting to delete the variable '${name}'. Please try again later or contact support if the issue persists.",
    SCREEN_DELETE_ERROR: "An unexpected error occurred while attempting to delete the screen '${name}'. Please try again later or contact support if the issue persists.",
    INCORRECT_SCREEN_ID: "The specified screen ID is invalid. Please verify the ID and try again",
    INCORRECT_BRANCH_ID: "The specified branch ID is invalid. Please verify the ID and try again",
    BRANCH_DELETE_ERROR: "An unexpected error occurred while attempting to delete the branch '${name}'. Please try again later or contact support if the issue persists.",
    SOCKET_NOT_INITIALIZED: "The socket is not initialized",
    WF_OUTPUT_PATH_INVALID: "Invalid workflow output. The defined output '${output}' with JSON path '${path}' cannot be found in the API response. Please check the path again.",
    INVALID_TYPOGRAPHY_NAME: "Invalid typography name. Please check the entered typography name.",
    INVALID_APP_HEADER_TEMPLATE: "Failed to clone: Invalid app header template.",
    PROPERTY_NOT_FOUND: "Property: '${property}'  not found!. Please check the property name",
    UPLOAD_ICON_FAILED: "Icon upload failed! please try again",
    INVALID_BOTTOM_NAVIGATOR: "Bottom tab navigator not recognized. Please make sure the navigator name is correct and properly configured.",
    NAVIGATION_TYPE_ERROR: "This screen must use 'tab' navigation. Please set its navigation type to 'tab' before adding it to the bottom tab navigator.",
    ATTRIBUTE_ENCODE_ERROR: "${attribute} cannot be encoded",
    DELETE_ERR_DATA_MAPPING_INCLUDED: "Unable to delete ${type}: '${name}' - a data mapping exist in other contexts.",
    DELETE_ERR_WIDGET_PROPERTY_INCLUDED: "Unable to delete ${type}: '${name}' - a widget property dependency exist in other contexts.",
    DELETE_SCR_PARAM_DATA_MAPPING_INCLUDED: "Unable to delete screen parameter '${name}' due to dependencies in other contexts.",
    SCREEN_PARAM_DELETE_ERROR: "An unexpected error occurred while attempting to delete parameter '${param}' the screen '${screen}'. Please try again later or contact support if the issue persists.",
    INCORRECT_SCR_PARAM_ID: "The specified screen parameter ID is invalid. Please verify the ID and try again",
    CLR_USED_IN_EXPRESSION: "Unable to remove color '${color}' since it's being used in an expression context.",
    UNABLE_TO_DELETE_DEPENDENCY_NOT_FOUND: "Unable to remove due to not able to identify dependency instance.",
    INVALID_CONTEXT: "Invalid context: '${context}' in '${object}'. The context must be a valid runtime expression as defined by the Arazzo specification. Please review your expression syntax.",
    INVALID_RUNTIME_EXPRESSION_VALUE: "Invalid runtime expression value: '${input}' in '${object}'. The value must be a valid runtime expression as defined by the Arazzo specification. Please review your expression syntax.",
    DUPLICATE_WORKFLOW_NAMES: "Duplicate workflow names found: '${duplicateNames}'",
    WORKFLOW_OUTPUT_STEP_REF_ERR: "The step reference '${reference}' could not be found. In the workflow outputs, under '${key}', the step name is incorrect. Please check the step name and try again.",
    WORKFLOW_STEP_OUTPUT_INPUT_REF_EXPR_INVALID: "The input reference '${reference}' could not be found. In step '${stepId}', the output '${key}' is referencing an invalid workflow input."
};
var Error_Name;
(function (Error_Name) {
    Error_Name["CRT_PRJCT_ERR"] = "CREATE_PROJECT_ERROR";
    Error_Name["ADD_SCR_ERR"] = "ADD_SCREEN_ERROR";
    Error_Name["DUPLICATE_SCR_ERR"] = "DUPLICATE_SCREEN_ERROR";
    Error_Name["ADD_BRNCH_ERR"] = "ADD_BRANCH_ERROR";
    Error_Name["SAVE_BRNCH_ERR"] = "SAVE_BRANCH_ERROR";
    Error_Name["DELETE_BRNCH_ERR"] = "DELETE_BRANCH_ERROR";
    Error_Name["ADD_EXPR_ERR"] = "ADD_EXPRESSION_ERROR";
    Error_Name["GET_SCR_BY_ID"] = "GET_SCREEN_BY_ID";
    Error_Name["GET_SCR_BY_NME"] = "GET_SCREEN_BY_NAME";
    Error_Name["APP_BLD_ERR"] = "APP_BUILD_ERROR";
    Error_Name["APP_PRV_ERR"] = "APP_PREVIEW_ERROR";
    Error_Name["WRKFL_ATC_ERR"] = "USE_WORKFLOW_ERROR";
    Error_Name["APP_SAVE_ERR"] = "APP_SAVE_ERR";
    Error_Name["CRT_SPLSH_SCR"] = "CREATE_SPLASH_SCREEN_ERROR";
    Error_Name["APP_LD_ERR"] = "APP_LOAD_ERROR";
    Error_Name["GET_WRKFL_MAP_BY_NME"] = "GET_WORKFLOW_MAPPING_BY_NAME_ERROR";
    Error_Name["FTCH_BRNCH"] = "FETCH_BRANCHES_ERROR";
    Error_Name["GET_ENV_BY_TYPE"] = "GET_ENVIRONMENT_BY_TYPE_ERROR";
    Error_Name["GET_ATTR_BY_ENV"] = "GET_ATTRIBUTE BY ENVIRONMENT_ERROR";
    Error_Name["SVE_SCR_ERR"] = "SAVE_SCREEN_ERROR";
    Error_Name["DLT_SCR_ERR"] = "DELETE_SCREEN_ERROR";
    Error_Name["FTCH_SCR_ERR"] = "FETCH_SCREEN_ERROR";
    Error_Name["GET_WRKFL_STP_BY_ID"] = "GET_WORKFLOW_STEP_BY_ID_ERROR";
    Error_Name["WRKFL_EXECUTE_ERR"] = "WORKFLOW_EXECUTE_ERROR";
    Error_Name["GET_STP_OTPT_PRM_BY_REF_ERR"] = "GET_STEP_OUTPUT_PARAMETER_BY_REF_ERROR";
    Error_Name["FTCH_WRKFL_ERR"] = "FETCH_WORKFLOW_ERROR";
    Error_Name["IMPRT_WRKFL_ERR"] = "WORKFLOW_IMPORT_ERROR";
    Error_Name["FTCH_WRKFL_LST_ERR"] = "FETCH_WORKFLOW_LIST_ERROR";
    Error_Name["GET_WRKFL_SRVCS_BY_NME_ERR"] = "GET_WORKFLOW_SERVICES_BY_NAME_ERROR";
    Error_Name["FTCH_WRKFL_LIB_LST_ERR"] = "FETCH_WORKFLOW_LIBRARY_LIST_ERROR";
    Error_Name["GET_WRKFL_LIB_BY_NME_ERR"] = "GET_WORKFLOW_LIBRARY_BY_NAME_ERROR";
    Error_Name["ADD_CLR_ERR"] = "ADD_COLOR_THEME_ERROR";
    Error_Name["SET_CLR_ERR"] = "UPDATE_COLOR_ERR";
    Error_Name["ADD_TYPO_ERR"] = "ADD_TYPOGRAPHY_ERROR";
    Error_Name["THM_SET_ERR"] = "THEME_SET_ERROR";
    Error_Name["THM_FTCH_ERR"] = "THEME_DATA_FETCH_ERROR";
    Error_Name["SCR_TEMPLATE_FTCH_ERR"] = "SCREEN_TEMPLATE_FETCH_ERROR";
    Error_Name["WDGT_GET_ERR"] = "WIDGET_LIBRARY_DATA_GET_ERROR";
    Error_Name["WDGT_SET_PRP_ERR"] = "WIDGET_PROPERTY_SET_ERROR";
    Error_Name["WDGT_GET_PRPT_ERR"] = "WIDGET_PROPERTIES_GET_ERROR";
    Error_Name["GET_LTST_BUILD_ERR"] = "GET_LATEST_BUILD_ERROR";
    Error_Name["DELETE_WORKFLOW_ERR"] = "DELETE_WORKFLOW_ERROR";
    Error_Name["ADD_USER_JOURNEY_ERR"] = "ADD_USER_JOURNEY_ERR";
    Error_Name["GET_USER_JOURNEY_ERR"] = "GET_USER_JOURNEY_ERR";
    Error_Name["SET_EVENT_ERR"] = "SET_EVENT_ERROR";
    Error_Name["SET_DATA_MAPPING_ERR"] = "SET_DATA_MAPPING_ERROR";
    Error_Name["FETCH_PUBLIC_USER_JOURNEY_ERR"] = "FETCH_PUBLIC_USER_JOURNEY_ERR";
    Error_Name["SET_FIRST_SCR_ERR"] = "SET_FIRST_SCREEN_ERROR";
    Error_Name["ADD_WIDGET_ERR"] = "ADD_WIDGET_ERROR";
    Error_Name["SET_VAR_ERR"] = "SET_VARIABLE_ERROR";
    Error_Name["ADD_VAR_ERR"] = "ADD_VARIABLE_ERROR";
    Error_Name["SAVE_VAR_ERR"] = "SAVE_VARIABLE_ERROR";
    Error_Name["DELETE_VAR_ERR"] = "DELETE_VARIABLE_ERROR";
    Error_Name["PREVIEW_SCR_ERR"] = "PREVIEW_SCREEN_ERROR";
    Error_Name["FETCH_SCR_ID_ERR"] = "FETCH_SCREEN_BY_ID_ERROR";
    Error_Name["APP_DELETE_ERR"] = "APP_DELETE_ERROR";
    Error_Name["SCR_DEL_ERR"] = "SCREEN_DELETE_ERROR";
    Error_Name["CLEAR_CACHE"] = "CLEAR_CACHE_ERROR";
    Error_Name["APP_WF_FETCH_ERR"] = "APP_WORKFLOW_FETCH_ERROR";
    Error_Name["DELETE_USR_JOURNEY_ERR"] = "DELETE_USER_JOURNEY_ERROR";
    Error_Name["ADD_UJ_ERR"] = "ADD_USER_JOURNEY_ERROR";
    Error_Name["SET_SCR_BCKGRND_CLR"] = "SET_SCREEN_BACKGROUND_COLOR";
    Error_Name["WORKFL_LIB_CREATE_ERR"] = "WORKFLOW_LIBRARY_CREATE_ERROR";
    Error_Name["CODE_PUSH_ERR"] = "CODE_PUSH_ERROR";
    Error_Name["GIT_CNCT_ERR"] = "GIT_CONNECT_ERROR";
    Error_Name["WORKFLOW_DOWNLOAD_ERR"] = "WORKFLOW_DOWNLOAD_ERROR";
    Error_Name["ADD_VALIDATION_RULE"] = "ADD_VALIDATION_RULE_ERROR";
    Error_Name["GET_EXPRESSION_CATALOG_ERR"] = "GET_EXPRESSION_CATALOG_ERROR";
    Error_Name["RMV_CLR_ERR"] = "THEME_COLOR_REMOVE_ERROR";
    Error_Name["APP_ICON_SET_ERR"] = "APP_ICON_SET_ERROR";
    Error_Name["WF_MAP_DEL_ERR"] = "WORKFLOW_MAP_DELETE_ERROR";
    Error_Name["SOCKET_NOT_INITIALIZED"] = "SOCKET_NOT_INITIALIZED";
    Error_Name["SET_APP_HEADER_ERROR"] = "SET_APP_HEADER_ERROR";
    Error_Name["ADD_BOTTOM_NAVIGATOR_ERR"] = "ADD_BOTTOM_TAB_NAVIGATOR_ERROR";
    Error_Name["SET_GRP_NME_ERR"] = "SET_GROUP_NAME_ERROR";
    Error_Name["BOTTOM_TB_FETCH_ERR"] = "BOTTOM_TAB_NAVIGATOR_LIBRARY_FETCH_ERROR";
    Error_Name["SET_PROPERTY_ERR"] = "SET_PROPERTY_ERROR";
    Error_Name["APP_HEADER_CREATE_ERR"] = "APP_HEADER_CREATE_ERROR";
    Error_Name["SAVE_ERR"] = "SAVE_ERROR";
    Error_Name["ADD_ACTION_ERR"] = "ADD_ACTION_ERROR";
    Error_Name["UPDATE_APP_HEADERS_FILED"] = "UPDATE_APP_HEADER_FAILED";
    Error_Name["REMOVE_APP_HEADER_ERR"] = "REMOVE_SCREEN_ERROR";
    Error_Name["APPHEADER_SET_PROPERTY_ERR"] = "APP_HEADER_SET_PROPERTY_ERROR";
    Error_Name["SCR_PARAMETER_DLT_ERR"] = "SCREEN_PARAMETER_DELETE_ERROR";
})(Error_Name = exports.Error_Name || (exports.Error_Name = {}));
