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
exports.ASWorkflow = void 0;
const ASObject_1 = require("../ASObject");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const enums_1 = require("../main/enums");
const ASApi_1 = require("./ASApi");
const ASOutput_1 = require("./ASOutput");
const ASParameter_1 = require("./ASParameter");
const ASRequest_1 = require("./ASRequest");
const ASResponse_1 = require("./ASResponse");
const ASService_1 = require("./ASService");
const ASUserInput_1 = require("./ASUserInput");
const ASWorkflowStep_1 = require("./ASWorkflowStep");
const ASUtils_1 = require("../main/ASUtils");
const ASWorkflowOutput_1 = require("./ASWorkflowOutput");
const ASWorkflowInfo_1 = require("./ASWorkflowInfo");
const ASSourceDescription_1 = require("./ASSourceDescription");
const ASObjectList_1 = require("../ASObjectList");
const ASWorkflowFailureAction_1 = require("./ASWorkflowFailureAction");
const ASWorkflowLibrary_1 = require("./ASWorkflowLibrary");
class ASWorkflow extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.sourceDescription = new ASObjectList_1.ASObjectList();
        this.steps = [];
        this.inputs = [];
        this.outputs = [];
        this.getWorkflowName = () => {
            return this.name;
        };
        this.getWorkflowSteps = () => {
            return this.steps;
        };
        this.getWorkflowInfo = () => {
            return this.info;
        };
        this.setWorkflowInfo = (info) => {
            this.info = info;
        };
        this.addWorkflowStep = (stepId) => {
            const wfStep = new ASWorkflowStep_1.ASWorkflowStep();
            wfStep.setStepId(stepId);
            this.steps.push(wfStep);
            return wfStep;
        };
        this.getWorkflowStepById = (stepId) => {
            try {
                const filteredStep = this.steps.find((step) => step.getStepId() === stepId);
                if (!filteredStep) {
                    throw new Error(`${stepId} :  ${ErrorConstants_1.ERROR_MESSAGES.WRKFL_STP_NT_FND}`);
                }
                return filteredStep;
            }
            catch (e) {
                throw (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.GET_WRKFL_STP_BY_ID);
            }
        };
        this.setIsAuthorizationWorkflow = (isAuthorized) => {
            this.isAuthorizationFlow = isAuthorized;
        };
        this.getIsAuthorizationWorkflow = () => {
            return this.isAuthorizationFlow;
        };
        this.setInputs = (inputs) => {
            this.inputs = inputs;
        };
        this.getInputs = () => {
            return this.inputs;
        };
        this.addSourceDescription = (name, url, type) => {
            const sd = new ASSourceDescription_1.ASSourceDescription();
            sd.setName(name);
            sd.setUrl(url);
            sd.setType(type);
            this.sourceDescription.addItem(sd);
            return sd;
        };
        this.getSourceDescription = () => {
            return this.sourceDescription;
        };
        this.getArazzoFileUrl = () => {
            return this.arazzoFileUrl;
        };
        this.setArazzoFileUrl = (fileUrl) => {
            return (this.arazzoFileUrl = fileUrl);
        };
        this.addInputs = (name, type, value, schema) => {
            const userInput = new ASUserInput_1.ASUserInput();
            userInput.setName(name);
            if (!Object.values(enums_1.ASWorkflowInputTypes).includes(type)) {
                const enumAsString = Object.values(enums_1.ASWorkflowInputTypes).join(", ");
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_WORKFLOW_INPUT.replace("${inputName}", name).replace("${allowedTypes}", enumAsString));
            }
            // if (this.getInputs().some((input) => input.getName() === name)) {
            //   throw new Error(ERROR_MESSAGES.DUPLICATE_WF_INPUT.replace('${name}', name));
            // }
            if (type === enums_1.ASWorkflowInputTypes.OBJECT ||
                type === enums_1.ASWorkflowInputTypes.ARRAY ||
                type === enums_1.ASWorkflowInputTypes.COMPOSITION) {
                if (!ASUtils_1.ASUtils.isEmpty(schema)) {
                    userInput.setXSchema(schema);
                }
                else {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.WRKFL_INPUT_SCHEMA);
                }
            }
            userInput.setType(type);
            userInput.setValue(value);
            this.inputs.push(userInput);
            return userInput;
        };
        //workflow execution
        this.execute = (disableProxy = false) => __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("POST", `/workflows/${this.getId()}/generator`, {
                    disableProxy,
                });
                return data;
            }
            catch (err) {
                if (err.response.data && Array.isArray(err.response.data.errors)) {
                    throw err.response.data;
                }
                else {
                    throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.WRKFL_EXECUTE_ERR);
                }
            }
        });
        this.download = () => __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/workflows/${this.getId()}/download-code`);
                return data;
            }
            catch (err) {
                if (err.response.data && Array.isArray(err.response.data.errors)) {
                    throw err.response.data;
                }
                else {
                    throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.WORKFLOW_DOWNLOAD_ERR);
                }
            }
        });
        this.getEnvironmentVariables = () => {
            var _a;
            const environmentVariables = [];
            const regex = /\$env\.(\w+)/g;
            for (const step of this.steps) {
                const endpoint = step.getApi().getEndpoint();
                if (endpoint) {
                    const endpointMatches = endpoint.match(regex);
                    if (endpointMatches) {
                        for (const match of endpointMatches) {
                            const variableName = match.replace("$env.", "");
                            if (!environmentVariables.includes(variableName)) {
                                environmentVariables.push(variableName);
                            }
                        }
                    }
                }
                const parameters = step.getParameters();
                if (parameters) {
                    for (const para of parameters) {
                        const paramMatches = (_a = para === null || para === void 0 ? void 0 : para.getValue()) === null || _a === void 0 ? void 0 : _a.match(regex);
                        if (paramMatches) {
                            for (const match of paramMatches) {
                                const variableName = match.replace("$env.", "");
                                if (!environmentVariables.includes(variableName)) {
                                    environmentVariables.push(variableName);
                                }
                            }
                        }
                    }
                }
            }
            return environmentVariables;
        };
        this.getWorkflowServices = () => {
            const services = [];
            for (const step of this.steps) {
                const serviceName = step.getApi().getParent().getName();
                if (!services.includes(serviceName)) {
                    services.push(serviceName);
                }
            }
            return services;
        };
        this.getStepOutputParameterByRef = (outputRef) => {
            try {
                const splitOutputRef = outputRef.split(".");
                const stepId = splitOutputRef[0];
                const parameterName = splitOutputRef[splitOutputRef.length - 1];
                const workflowStep = this.getWorkflowStepById(stepId);
                const outputParams = workflowStep
                    .getOutput()
                    .getParameters();
                const findParam = outputParams.find((para) => para.getName() === parameterName);
                if (findParam) {
                    return findParam.getValue();
                }
                else {
                    throw new Error(`${parameterName} :  ${ErrorConstants_1.ERROR_MESSAGES.PARAMETER_NT_FOUND}`);
                }
            }
            catch (e) {
                throw (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.GET_STP_OTPT_PRM_BY_REF_ERR);
            }
        };
        this.getStringAfterBody = (inputString) => {
            // Split the input string by "body"
            const parts = inputString.split("body");
            // Check if "body" exists in the input string
            if (parts.length > 1) {
                // Return the part after "body"
                return parts[1].replace(/{|}/g, "");
            }
            else {
                // If "body" doesn't exist, return null or any other appropriate value
                return null;
            }
        };
        this.fetchWorkflow = (workflowId = this.getId(), expires, signature) => __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            try {
                const extraQueryParams = expires && signature
                    ? `?expires=${expires}&signature=${signature}`
                    : "";
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/workflows/${workflowId}${extraQueryParams}`);
                const userInputDataResponse = yield client.callApi("GET", `/workflows/${workflowId}/user-inputs`);
                const workflow = data === null || data === void 0 ? void 0 : data.data;
                const userInputs = (_a = userInputDataResponse.data.data) !== null && _a !== void 0 ? _a : [];
                this.inputs = [];
                this.steps = [];
                this.outputs = [];
                const { steps, id, name, description, isAuthorizationFlow, info, sourceDescriptions, workflowLibrary, updatedAt, createdAt, outputs, schemas, arazzoFileUrl, } = workflow;
                this.setId(id);
                this.setName(name);
                this.setDescription(description);
                this.setIsAuthorizationWorkflow(isAuthorizationFlow);
                this.setLastUpdatedTime(updatedAt);
                this.setLastSavedTime(createdAt);
                this.setArazzoFileUrl(arazzoFileUrl);
                ASUtils_1.ASUtils.validateJSONSchemas(schemas);
                this.setSchemas(schemas);
                const workflowInfo = new ASWorkflowInfo_1.ASWorkflowInfo();
                workflowInfo.setTitle(info === null || info === void 0 ? void 0 : info.title);
                workflowInfo.setSummary(info === null || info === void 0 ? void 0 : info.summary);
                workflowInfo.setDescription(info === null || info === void 0 ? void 0 : info.description);
                workflowInfo.setVersion(info === null || info === void 0 ? void 0 : info.version);
                this.info = workflowInfo;
                for (const input of userInputs) {
                    const { name, type, value, xSchema, required, workflowExpression, description, } = input;
                    const inputInstance = this.addInputs(name, type, value, xSchema);
                    inputInstance.setId(input === null || input === void 0 ? void 0 : input.id);
                    inputInstance.setRequired(required);
                    inputInstance.setDescription(description);
                    if (workflowExpression) {
                        inputInstance.setWorkflowExpression(workflowExpression.expression);
                    }
                    // inputInstance.setParentRef(this);
                }
                const workflowLibraryInfo = workflowLibrary[0];
                if (workflowLibraryInfo.id && workflowLibraryInfo.title) {
                    this.setWorkflowLibraryInfo(workflowLibraryInfo.id, workflowLibraryInfo.title);
                }
                // //read source descriptions
                if (sourceDescriptions) {
                    for (const srcDesc of sourceDescriptions) {
                        const { id, name, url, type } = srcDesc;
                        const srcDescInstance = this.addSourceDescription(name, url, type);
                        srcDescInstance.setId(id);
                    }
                }
                for (const stepObj of steps !== null && steps !== void 0 ? steps : []) {
                    const workflowStep = new ASWorkflowStep_1.ASWorkflowStep();
                    workflowStep.setStepId(stepObj === null || stepObj === void 0 ? void 0 : stepObj.stepId);
                    workflowStep.setDescription(stepObj === null || stepObj === void 0 ? void 0 : stepObj.description);
                    workflowStep.setDependsOn(stepObj === null || stepObj === void 0 ? void 0 : stepObj.dependsOn);
                    const stepInfoResponse = yield client.callApi("GET", `/workflows/${workflowId}/steps/${stepObj.id}`);
                    const step = stepInfoResponse.data.data;
                    const { id, method, operationId, description, alias, tag, endpoint, parent, requestBody, responses, } = step === null || step === void 0 ? void 0 : step.api;
                    const apiInstance = new ASApi_1.ASApi();
                    apiInstance.setId(id);
                    apiInstance.setMethod(method);
                    apiInstance.setOperationId(operationId);
                    apiInstance.setDescription(description);
                    apiInstance.setAlias(alias);
                    apiInstance.setTag(tag);
                    apiInstance.setEndpoint(endpoint);
                    //initialize request body
                    if (!ASUtils_1.ASUtils.isEmpty(requestBody)) {
                        const apiRequestBody = new ASRequest_1.ASRequest();
                        apiRequestBody.setContentType(requestBody === null || requestBody === void 0 ? void 0 : requestBody.contentType);
                        const requestSchema = requestBody === null || requestBody === void 0 ? void 0 : requestBody.schema;
                        apiRequestBody.setSchema(requestSchema);
                        apiInstance.setRequestBody(apiRequestBody);
                    }
                    for (const res of responses) {
                        const apiResponse = new ASResponse_1.ASResponse();
                        apiResponse.setContentType(res === null || res === void 0 ? void 0 : res.contentType);
                        const requestSchema = res === null || res === void 0 ? void 0 : res.schema;
                        apiResponse.setSchema(requestSchema);
                        apiResponse.setCode(res === null || res === void 0 ? void 0 : res.code);
                        apiInstance.setResponses(apiResponse);
                    }
                    const serviceInstance = new ASService_1.ASService();
                    serviceInstance.setId(parent === null || parent === void 0 ? void 0 : parent.id);
                    serviceInstance.setName(parent === null || parent === void 0 ? void 0 : parent.serviceName);
                    serviceInstance.setDescription(parent === null || parent === void 0 ? void 0 : parent.description);
                    serviceInstance.setBaseUrl(parent === null || parent === void 0 ? void 0 : parent.baseUrl);
                    serviceInstance.setLastUpdatedTime(parent === null || parent === void 0 ? void 0 : parent.lastUpdatedTime);
                    apiInstance.setParent(serviceInstance);
                    workflowStep.setApi(apiInstance);
                    const { successAction, failureAction, output, parameters, successCriteria, } = step;
                    for (const para of parameters) {
                        const { name, value, type, workflowExpression } = para;
                        const parameterInstance = workflowStep.addInputParameter(name, para === null || para === void 0 ? void 0 : para.in, value);
                        parameterInstance.setType(type);
                        if (workflowExpression) {
                            parameterInstance.setWorkflowExpression(workflowExpression === null || workflowExpression === void 0 ? void 0 : workflowExpression.expression);
                        }
                        // parameterInstance.setXmappingSchema(xMappingSchema);
                    }
                    if (successCriteria) {
                        for (const criteriaObj of successCriteria) {
                            const { condition, context, type, workflowExpression } = criteriaObj;
                            const criteria = workflowStep.addSuccessCriteria(condition, context, type);
                            if (workflowExpression) {
                                criteria.setWorkflowExpression(workflowExpression === null || workflowExpression === void 0 ? void 0 : workflowExpression.expression);
                            }
                        }
                    }
                    if (successAction) {
                        for (const action of successAction) {
                            const { type, stepId, criteria, name } = action;
                            const successInstance = workflowStep.addWorkflowAction("SUCCESS_ACTION", type, stepId);
                            successInstance.setName(name);
                            criteria.forEach((crt) => {
                                const successCriteria = successInstance.addCriteria(crt === null || crt === void 0 ? void 0 : crt.context, crt === null || crt === void 0 ? void 0 : crt.condition, crt === null || crt === void 0 ? void 0 : crt.type);
                                if (crt === null || crt === void 0 ? void 0 : crt.workflowExpression) {
                                    successCriteria.setWorkflowExpression(crt === null || crt === void 0 ? void 0 : crt.workflowExpression.expression);
                                }
                            });
                        }
                    }
                    if (failureAction) {
                        for (const action of failureAction) {
                            const { criteria } = action;
                            const failureInstance = workflowStep.addWorkflowAction("FAILURE_ACTION", action === null || action === void 0 ? void 0 : action.type, action === null || action === void 0 ? void 0 : action.stepId);
                            failureInstance.setName(action === null || action === void 0 ? void 0 : action.name);
                            if (failureInstance instanceof ASWorkflowFailureAction_1.ASWorkflowFailureAction) {
                                failureInstance.setRetryAfter(action === null || action === void 0 ? void 0 : action.retryAfter);
                                failureInstance.setRetryLimit(action === null || action === void 0 ? void 0 : action.retryLimit);
                            }
                            criteria.forEach((crt) => {
                                const failureCriteria = failureInstance.addCriteria(crt === null || crt === void 0 ? void 0 : crt.context, crt === null || crt === void 0 ? void 0 : crt.condition, crt === null || crt === void 0 ? void 0 : crt.type);
                                if (crt === null || crt === void 0 ? void 0 : crt.workflowExpression) {
                                    failureCriteria.setWorkflowExpression(crt === null || crt === void 0 ? void 0 : crt.workflowExpression.expression);
                                }
                            });
                        }
                    }
                    // const match = output?.schema?.match(ASUtils.SCHEMA_PATTERN);
                    // const outputSchemaRef = match[1];
                    // const outputSchema = workflow?.schemas[outputSchemaRef];
                    if (output === null || output === void 0 ? void 0 : output.parameters) {
                        const outputInstance = new ASOutput_1.ASOutput();
                        // outputInstance.setSchema(outputSchema);
                        for (const outputPara of output === null || output === void 0 ? void 0 : output.parameters) {
                            const outputParameterInstance = outputInstance.addOutputParameter(outputPara === null || outputPara === void 0 ? void 0 : outputPara.name, outputPara === null || outputPara === void 0 ? void 0 : outputPara.in, outputPara === null || outputPara === void 0 ? void 0 : outputPara.value
                            // outputPara?.required
                            );
                            outputParameterInstance.setType(outputPara === null || outputPara === void 0 ? void 0 : outputPara.type);
                            if (outputPara === null || outputPara === void 0 ? void 0 : outputPara.workflowExpression) {
                                outputParameterInstance.setWorkflowExpression((_b = outputPara === null || outputPara === void 0 ? void 0 : outputPara.workflowExpression) === null || _b === void 0 ? void 0 : _b.expression);
                            }
                        }
                        workflowStep.setOutput(outputInstance);
                    }
                    this.steps.push(workflowStep);
                }
                if (outputs) {
                    this.setOutputs([]);
                    for (const output of outputs) {
                        const { name, outputRef } = output;
                        const workflowOutputInstance = this.addOutput(name, outputRef);
                        if (output === null || output === void 0 ? void 0 : output.workflowExpression) {
                            workflowOutputInstance.setWorkflowExpression((_c = output === null || output === void 0 ? void 0 : output.workflowExpression) === null || _c === void 0 ? void 0 : _c.expression);
                        }
                    }
                }
            }
            catch (e) {
                throw yield (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.FTCH_WRKFL_ERR);
            }
        });
        this.delete = () => __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                yield client.callApi("DELETE", `/workflows/${this.getId()}`);
            }
            catch (e) {
                throw yield (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.DELETE_WORKFLOW_ERR);
            }
        });
        this.setSchemas = (schemas) => {
            this.schemas = schemas;
        };
        this.getSchemas = () => {
            return this.schemas;
        };
        this.getSchemaByPath = (path) => {
            return ASUtils_1.ASUtils.isPathAvailableInSchema(this.schemas, path, true);
        };
        this.getOutputs = () => {
            return this.outputs;
        };
        this.setOutputs = (outputs) => {
            this.outputs = outputs;
        };
        this.addOutput = (name, ref) => {
            const workflowOutput = new ASWorkflowOutput_1.ASWorkflowOutput();
            workflowOutput.setName(name);
            workflowOutput.setOutputRef(ref);
            workflowOutput.setWorkflowExpression(ref);
            if (workflowOutput.getWorkflowExpression().getType() ===
                enums_1.ASWorkflowExpressionTypeEnum.JSONATA) {
                const outputParameter = new ASParameter_1.ASParameter();
                outputParameter.setName(name);
                outputParameter.setIn("expression");
                outputParameter.setValue(ref);
                outputParameter.setType("string");
                workflowOutput.setOutput(outputParameter);
                this.outputs.push(workflowOutput);
            }
            else {
                const extractedData = ASUtils_1.ASUtils.extractStepOutputReference(ref);
                if (extractedData) {
                    const { stepId, variable, notation, path } = extractedData;
                    const step = this.getWorkflowSteps().find((step) => step.getStepId() === stepId);
                    if (!step) {
                        throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_WORKFLOW_STEP.replace("${value}", ref));
                    }
                    const stepOutputParameters = step.getOutput().getParameters();
                    const output = stepOutputParameters.find((outputPara) => outputPara.getName() === variable);
                    if (!output) {
                        throw new Error(ErrorConstants_1.ERROR_MESSAGES.STEP_OUTPUT_INCORRECT_IN_WF_OUTPUT.replace("${value}", ref).replace("${outputValue}", variable));
                    }
                    const combiner = notation === "dot" ? "." : "#/";
                    const value = `${output.getValue()}${combiner && path ? `${combiner}${path}` : ""}`;
                    const outputParameter = new ASParameter_1.ASParameter();
                    outputParameter.setName(name);
                    outputParameter.setIn(output.getInType());
                    outputParameter.setValue(value);
                    outputParameter.setType(output.getType());
                    workflowOutput.setOutput(outputParameter);
                    workflowOutput.setWorkflowStep(step);
                    this.outputs.push(workflowOutput);
                }
            }
            return workflowOutput;
        };
        this.setWorkflowLibraryInfo = (id, name) => {
            const workflowLibrary = new ASWorkflowLibrary_1.ASWorkflowLibrary();
            workflowLibrary.setName(name);
            workflowLibrary.setId(id);
            this.workflowLibraryInfo = workflowLibrary;
        };
        this.getWorkflowLibraryInfo = () => {
            return this.workflowLibraryInfo;
        };
    }
    getPayload() {
        return {
            name: this.getName(),
            info: this.getWorkflowInfo(),
            description: this.getDescription(),
            isAuthorizationFlow: this.getIsAuthorizationWorkflow(),
            sourceDescriptions: Array.from(this.getSourceDescription()),
            steps: this.getWorkflowSteps().map((step) => {
                let successOrder = 1;
                let failureOrder = 1;
                return {
                    stepId: step.getStepId(),
                    description: step.getDescription(),
                    api: step.getApi(),
                    parameters: step.getParameters(),
                    successAction: Array.from(step.getOnSuccess()).map((action) => (Object.assign(Object.assign({}, action), { order: successOrder++ }))),
                    failureAction: Array.from(step.getOnFailure()).map((action) => (Object.assign(Object.assign({}, action), { order: failureOrder++ }))),
                    successCriteria: Array.from(step.getSuccessCriteria()),
                    output: step.getOutput(),
                };
            }),
            schemas: this.getSchemas(),
            userInputs: this.getInputs()
                .map((input) => ({
                name: input.getName(),
                type: input.getType(),
                value: input.getValue(),
                description: input.getDescription(),
                xSchema: input.getXSchema(),
                required: input.isRequired(),
                workflowExpression: input.getWorkflowExpression(),
            }))
                .sort((a, b) => {
                return (b.required ? 1 : 0) - (a.required ? 1 : 0);
            }),
            outputs: this.getOutputs().map((output) => ({
                name: output.getName(),
                outputRef: output.getOutputRef(),
                workflowExpression: output.getWorkflowExpression(),
            })),
        };
    }
}
exports.ASWorkflow = ASWorkflow;
