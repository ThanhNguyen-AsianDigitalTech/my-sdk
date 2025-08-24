"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASArazzoWorkflowFactory = void 0;
/* eslint-disable @typescript-eslint/no-var-requires */
const _2020_1 = __importDefault(require("ajv/dist/2020"));
const ajv_formats_1 = __importDefault(require("ajv-formats"));
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const json_schema_ref_parser_1 = __importDefault(require("@apidevtools/json-schema-ref-parser"));
const __1 = require("..");
const ASApi_1 = require("./ASApi");
const ASOutput_1 = require("./ASOutput");
const ASWorkflow_1 = require("./ASWorkflow");
const enums_1 = require("../main/enums");
const ASWorkflowInfo_1 = require("./ASWorkflowInfo");
const constants_1 = require("../assets/constants");
const ASWorkflowFailureAction_1 = require("./ASWorkflowFailureAction");
const ASRequest_1 = require("./ASRequest");
const ASResponse_1 = require("./ASResponse");
const ASService_1 = require("./ASService");
const yaml_1 = __importDefault(require("yaml"));
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
const swagger_parser_1 = __importDefault(require("@apidevtools/swagger-parser"));
const fast_json_patch_1 = require("fast-json-patch");
const text_case_1 = require("text-case");
const yamlAST = __importStar(require("yaml-ast-parser"));
const ASWorkflowExpression_1 = require("./ASWorkflowExpression");
const enums_2 = require("../main/enums");
class ASArazzoWorkflowFactory {
    constructor() {
        this.errors = [];
        this.workflow = new ASWorkflow_1.ASWorkflow();
        this.currentWorkflowIndex = 0; // Track current workflow being processed
    }
    processWorkflow(specificationString, languageInput, workflowLibrary) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            this.errors = [];
            this.invalidStepOutputs = [];
            this.workflow = new ASWorkflow_1.ASWorkflow();
            const language = languageInput || "JSON";
            let specification = undefined;
            try {
                if (language === "JSON") {
                    specification = JSON.parse(specificationString);
                }
                else if (language === "YAML") {
                    specification = specificationString;
                }
            }
            catch (error) {
                this.addErrorMessage("", "Invalid data format", {
                    InvalidFormat: "Arazzo Specification",
                });
                return {
                    errors: this.errors,
                    workflow: this.workflow,
                    supportedVersions: this.supportedVersion,
                    importedWorkflows: [],
                    workflowLibrary: workflowLibrary !== null && workflowLibrary !== void 0 ? workflowLibrary : new __1.ASWorkflowLibrary(),
                };
            }
            // console.time("start-reading");
            const ajv = new _2020_1.default({
                coerceTypes: true,
                useDefaults: true,
                removeAdditional: false,
                strictSchema: false,
                allErrors: true,
                strict: false,
                allowUnionTypes: true,
            });
            (0, ajv_formats_1.default)(ajv);
            const workflowDefinition = this.isJsonObject(specification);
            if (typeof workflowDefinition === "boolean" && !workflowDefinition)
                return {
                    errors: this.errors,
                    workflow: this.workflow,
                    supportedVersions: this.supportedVersion,
                    workflowLibrary: workflowLibrary !== null && workflowLibrary !== void 0 ? workflowLibrary : new __1.ASWorkflowLibrary(),
                    importedWorkflows: [],
                };
            const resolvedSpec = (yield this.resolveSpecification(workflowDefinition));
            //check storageBaseUrl provided or not
            if (!__1.AppStudioSDK.getStorageBaseUrl()) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.STORAGE_BASE_URL_NT_PROVIDED);
            }
            const supportedVersions = yield this.getSupportedVersions();
            if (supportedVersions) {
                this.supportedVersion = supportedVersions;
            }
            //dynamic loading schema
            let validationSchema;
            const version = resolvedSpec === null || resolvedSpec === void 0 ? void 0 : resolvedSpec.arazzo;
            try {
                if (version) {
                    validationSchema = (yield this.getValidationSchema(version));
                }
                else {
                    this.addErrorMessage("", ErrorConstants_1.ERROR_MESSAGES.REQ_ARAZZO, {
                        missingProperty: "arazzo",
                    });
                    return {
                        errors: this.errors,
                        workflow: this.workflow,
                        supportedVersions: this.supportedVersion,
                        workflowLibrary: workflowLibrary !== null && workflowLibrary !== void 0 ? workflowLibrary : new __1.ASWorkflowLibrary(),
                        importedWorkflows: [],
                    };
                }
            }
            catch (err) {
                return {
                    errors: this.errors,
                    workflow: this.workflow,
                    supportedVersions: this.supportedVersion,
                    workflowLibrary: new __1.ASWorkflowLibrary(),
                    importedWorkflows: [],
                };
            }
            const validate = ajv.compile(validationSchema);
            validate(workflowDefinition);
            (_a = validate.errors) === null || _a === void 0 ? void 0 : _a.map((err) => this.addErrorMessage(err.instancePath, err.message || "unknown", err.params));
            const hasMultipleWorkflows = resolvedSpec.workflows && resolvedSpec.workflows.length > 1;
            if (hasMultipleWorkflows) {
                const hasDuplicateWorkflows = this.checkForDuplicateWorkflowNames(resolvedSpec);
                if (hasDuplicateWorkflows) {
                    this.updateLineNumber(specificationString, language);
                    return {
                        errors: this.errors,
                        workflow: this.workflow,
                        supportedVersions: this.supportedVersion,
                        workflowLibrary: workflowLibrary !== null && workflowLibrary !== void 0 ? workflowLibrary : new __1.ASWorkflowLibrary(),
                        importedWorkflows: [],
                    };
                }
                const multiWorkflowResult = yield this.validateMultipleWorkflows(resolvedSpec, validationSchema, specificationString, language, workflowLibrary);
                return multiWorkflowResult;
            }
            else {
                // Single workflow - maintain backward compatibility
                const singleResult = yield this.validateSingleWorkflow(resolvedSpec, validationSchema, specificationString, language, 0, workflowLibrary);
                return {
                    errors: singleResult.errors,
                    workflow: singleResult.workflow,
                    supportedVersions: singleResult.supportedVersions,
                    workflowLibrary: singleResult.workflowLibrary,
                    importedWorkflows: singleResult.importedWorkflows,
                };
            }
        });
    }
    /**
     * Validates that all workflow names (workflowId) in the Arazzo specification are unique.
     *
     * This function checks for duplicate workflowId values across all workflows in the specification
     * and adds error messages with correct paths for any duplicates found.
     *
     * @param resolvedSpec - The resolved Arazzo specification containing workflows to validate
     */
    checkForDuplicateWorkflowNames(resolvedSpec) {
        const { workflows } = resolvedSpec;
        // Early return if no workflows to validate
        if (!workflows || workflows.length === 0) {
            return false;
        }
        // Track workflow IDs with their first occurrence index
        const seenWorkflowIds = new Map();
        // Track duplicate entries with their indices
        const duplicateEntries = [];
        // Check each workflow for duplicate workflowId
        for (let index = 0; index < workflows.length; index++) {
            const workflow = workflows[index];
            const { workflowId } = workflow;
            // Skip workflows that don't have a workflowId defined
            if (!workflowId) {
                continue;
            }
            // Check if this workflowId has been seen before
            if (seenWorkflowIds.has(workflowId)) {
                // Add this duplicate occurrence
                duplicateEntries.push({ workflowId, index });
                // Also add the first occurrence if not already added
                const firstIndex = seenWorkflowIds.get(workflowId);
                const alreadyAddedFirst = duplicateEntries.some((entry) => entry.workflowId === workflowId && entry.index === firstIndex);
                if (!alreadyAddedFirst) {
                    duplicateEntries.push({ workflowId, index: firstIndex });
                }
            }
            else {
                // First time seeing this workflowId, record its index
                seenWorkflowIds.set(workflowId, index);
            }
        }
        // Add error messages for all duplicate entries
        for (const { workflowId, index } of duplicateEntries) {
            this.addErrorMessage(`/workflows/${index}/workflowId`, ErrorConstants_1.ERROR_MESSAGES.DUPLICATE_WORKFLOW_NAMES.replace("${duplicateNames}", workflowId), { duplicateWorkflow: workflowId });
        }
        if (duplicateEntries.length > 0) {
            return true;
        }
        else {
            return false;
        }
    }
    /**
     * Validate multiple workflows and return a WorkflowLibrary containing all workflows
     */
    validateMultipleWorkflows(resolvedSpec, validationSchema, specificationString, language, workflowLibInstance) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            let workflowLibrary = new __1.ASWorkflowLibrary();
            const addedWorkflows = [];
            if (workflowLibInstance) {
                workflowLibrary = workflowLibInstance;
            }
            else {
                // Set library info from the Arazzo info section
                if (resolvedSpec.info) {
                    const info = resolvedSpec.info;
                    workflowLibrary.setName(info.title || "Arazzo Workflow Library");
                    workflowLibrary.setSummary(info.summary);
                    workflowLibrary.setVersion(info.version || resolvedSpec.arazzo);
                    // workflowLibrary.setDescription(info.description);
                }
            }
            const allErrors = [];
            // Process each workflow
            for (let i = 0; i < resolvedSpec.workflows.length; i++) {
                this.currentWorkflowIndex = i;
                // Create a temporary spec with only one workflow for validation
                const singleWorkflowSpec = Object.assign(Object.assign({}, resolvedSpec), { workflows: [resolvedSpec.workflows[i]] });
                try {
                    const workflowResult = yield this.validateSingleWorkflow(singleWorkflowSpec, validationSchema, specificationString, language, i);
                    // Add workflow-specific errors with workflow index
                    const workflowErrors = workflowResult.errors.map((error) => (Object.assign(Object.assign({}, error), { workflowIndex: i, path: error.path.replace(/\/workflows\/0\//, `/workflows/${i}/`) })));
                    allErrors.push(...workflowErrors);
                    // If workflow has no critical errors, add it to the library
                    if (workflowErrors.length === 0 ||
                        !this.hasCriticalErrors(workflowErrors)) {
                        workflowLibrary.addItem(workflowResult.workflow);
                        addedWorkflows.push({
                            id: workflowResult.workflow.getName(),
                            version: workflowResult.workflow.getWorkflowInfo().getVersion(),
                        });
                    }
                }
                catch (error) {
                    throw error;
                }
            }
            const updatedLineNumbers = (_a = this.updateLineNumber(specificationString, language, allErrors)) !== null && _a !== void 0 ? _a : [];
            return {
                errors: updatedLineNumbers,
                workflow: new ASWorkflow_1.ASWorkflow(),
                workflowLibrary: workflowLibrary,
                supportedVersions: this.supportedVersion,
                importedWorkflows: addedWorkflows,
            };
        });
    }
    /**
     * Validate a single workflow (used for both single and multiple workflow scenarios)
     */
    validateSingleWorkflow(resolvedSpec, validationSchema, specificationString, language, workflowIndex = 0, workflowLibInstance) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            // Reset state for single workflow processing
            this.errors = [];
            this.invalidStepOutputs = [];
            this.workflow = new ASWorkflow_1.ASWorkflow();
            this.currentWorkflowIndex = workflowIndex;
            let workflowLibrary = new __1.ASWorkflowLibrary();
            const addedWorkflows = [];
            // Validate against schema
            const ajv = new _2020_1.default({
                coerceTypes: true,
                useDefaults: true,
                removeAdditional: false,
                strictSchema: false,
                allErrors: true,
                strict: false,
                allowUnionTypes: true,
            });
            (0, ajv_formats_1.default)(ajv);
            const validate = ajv.compile(validationSchema);
            validate(resolvedSpec);
            (_a = validate.errors) === null || _a === void 0 ? void 0 : _a.map((err) => this.addErrorMessage(err.instancePath, err.message || "unknown", err.params));
            this.validateWorkflowId(resolvedSpec);
            this.readWorkflowInfoData(resolvedSpec);
            this.readArazzoInfo(resolvedSpec);
            this.isAuthorizationWorkflow(resolvedSpec);
            this.readSourceDescriptions(resolvedSpec);
            this.validateWorkflowInputs(resolvedSpec);
            const hasWorkflowRef = this.hasWorkflowRefInSteps(resolvedSpec);
            yield this.validateWorkflowSteps(resolvedSpec, hasWorkflowRef === null || hasWorkflowRef === void 0 ? void 0 : hasWorkflowRef.stepIds);
            this.validateWorkflowOutputs(resolvedSpec, hasWorkflowRef === null || hasWorkflowRef === void 0 ? void 0 : hasWorkflowRef.stepIds);
            this.updateLineNumber(specificationString, language);
            if (workflowLibInstance) {
                workflowLibrary = workflowLibInstance;
            }
            else {
                const workflowInfo = this.workflow.getWorkflowInfo();
                workflowLibrary.setName(workflowInfo.getTitle());
                workflowLibrary.setSummary(workflowInfo.getSummary());
                workflowLibrary.setVersion(workflowInfo.getVersion());
            }
            workflowLibrary.addItem(this.workflow);
            addedWorkflows.push({
                id: this.workflow.getName(),
                version: this.workflow.getWorkflowInfo().getVersion(),
            });
            return {
                errors: this.errors,
                workflow: this.workflow,
                workflowLibrary: workflowLibrary,
                supportedVersions: this.supportedVersion,
                importedWorkflows: addedWorkflows,
            };
        });
    }
    /**
     * Check if errors contain critical validation issues
     */
    hasCriticalErrors(errors) {
        const criticalErrorPatterns = [
            "Invalid data format",
            "workflowId",
            "Invalid workflow format",
            "arazzo",
        ];
        return errors.some((error) => criticalErrorPatterns.some((pattern) => error.message.toLowerCase().includes(pattern.toLowerCase())));
    }
    getSupportedVersions() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const fileImporter = new __1.ASFileImporter();
                const res = yield fileImporter.importRemoteFileFromURL(`${__1.AppStudioSDK.getStorageBaseUrl()}/Arazzo/version-supported.json`);
                const data = res.getFileContent();
                return data === null || data === void 0 ? void 0 : data.map((version) => version.version);
            }
            catch (err) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.CANNOT_GET_SUPPORT_VERSIONS);
            }
        });
    }
    getValidationSchema(version) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const majorMinorVersion = version.split(".").slice(0, 2).join(".");
                const fileImporter = new __1.ASFileImporter();
                const res = yield fileImporter.importRemoteFileFromURL(`${__1.AppStudioSDK.getStorageBaseUrl()}/Arazzo/schemas/${majorMinorVersion}/schema.json`);
                return res.getFileContent();
            }
            catch (err) {
                this.addErrorMessage("", ErrorConstants_1.ERROR_MESSAGES.INVALID_ARAZZO_VERSION.replace("${version}", version), { invalidVersion: "arazzo" });
                throw err;
            }
        });
    }
    validateWorkflowId(specification) {
        const { workflows } = specification;
        const workflowObj = workflows[0];
        if (!(workflowObj === null || workflowObj === void 0 ? void 0 : workflowObj.workflowId)) {
            this.addErrorMessage("/workflows/0", ErrorConstants_1.ERROR_MESSAGES.WF_ID_NOT_PROVIDED, {
                missingProperty: "workflowId",
            });
        }
    }
    convertPath(path) {
        return path
            .replace(/^\/|\/$/g, "") // Remove leading/trailing slashes
            .split("/")
            .map((part) => (isNaN(part) ? part : `${part}`)) // Keep numbers as strings
            .join("."); // Join with dots
    }
    updateLineNumber(specification, language, customErrors) {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const jsonMap = require("json-source-map");
        let map;
        let jsonStringSource;
        if (language === "JSON") {
            jsonStringSource = jsonMap.parse(specification);
        }
        else {
            map = yamlAST.safeLoad(specification);
        }
        // Use customErrors if provided, otherwise use this.errors
        const errorsToProcess = customErrors || this.errors;
        const updatedErrors = errorsToProcess.map((error) => {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            const lineNumberObj = {
                startLineNumber: 1,
                endLineNumber: 1,
                startColumn: 1,
                endColumn: 1,
            };
            try {
                if (language === "JSON") {
                    const pathValidation = jsonStringSource === null || jsonStringSource === void 0 ? void 0 : jsonStringSource.pointers[error.path];
                    if (pathValidation) {
                        lineNumberObj["startLineNumber"] =
                            ((_b = (_a = pathValidation === null || pathValidation === void 0 ? void 0 : pathValidation.value) === null || _a === void 0 ? void 0 : _a.line) !== null && _b !== void 0 ? _b : 0) + 1;
                        lineNumberObj["endLineNumber"] =
                            ((_d = (_c = pathValidation === null || pathValidation === void 0 ? void 0 : pathValidation.valueEnd) === null || _c === void 0 ? void 0 : _c.line) !== null && _d !== void 0 ? _d : 0) + 1;
                        lineNumberObj["startColumn"] =
                            ((_f = (_e = pathValidation === null || pathValidation === void 0 ? void 0 : pathValidation.value) === null || _e === void 0 ? void 0 : _e.column) !== null && _f !== void 0 ? _f : 0) + 1;
                        lineNumberObj["endColumn"] =
                            ((_h = (_g = pathValidation === null || pathValidation === void 0 ? void 0 : pathValidation.valueEnd) === null || _g === void 0 ? void 0 : _g.column) !== null && _h !== void 0 ? _h : 0) + 1;
                    }
                }
                if (language === "YAML" && map) {
                    const { node, parent } = this.getNodeByPathForYaml(map, this.convertPath(error.path));
                    if (node || parent) {
                        const targetNode = node !== null && node !== void 0 ? node : parent;
                        if (targetNode) {
                            const { startPosition } = targetNode;
                            const { line, column } = this.getLineAndColumnFromPositionForYaml(startPosition, specification);
                            lineNumberObj.startLineNumber = line;
                            lineNumberObj.endLineNumber = line;
                            lineNumberObj.startColumn = column;
                            lineNumberObj.endColumn = column;
                        }
                    }
                }
            }
            catch (error) {
                console.log("error", error);
            }
            return Object.assign(Object.assign({}, error), { lineNumber: lineNumberObj });
        });
        // If customErrors was passed, return the updated array
        // Otherwise, update this.errors and don't return anything (keeping current behavior)
        if (customErrors) {
            return updatedErrors;
        }
        else {
            this.errors = updatedErrors;
        }
    }
    /**
     * Gets the closest existing node by path.
     * If a key is missing, it returns the last found valid parent node.
     */
    getNodeByPathForYaml(node, path) {
        const keys = path.split(".");
        let currentNode = node;
        let parentNode = null;
        for (const key of keys) {
            if (currentNode.kind === yamlAST.Kind.MAP) {
                const mapNode = currentNode;
                const mapping = mapNode.mappings.find((m) => m.key.value === key || m.key.value === String(parseInt(key, 10)));
                if (mapping) {
                    parentNode = currentNode;
                    currentNode = mapping.value;
                }
                else {
                    return { node: parentNode, parent: null }; // Return parent instead of null
                }
            }
            else if (currentNode.kind === yamlAST.Kind.SEQ) {
                const seqNode = currentNode;
                const index = parseInt(key, 10);
                if (!isNaN(index) && seqNode.items[index]) {
                    parentNode = currentNode;
                    currentNode = seqNode.items[index];
                }
                else {
                    return { node: parentNode, parent: null };
                }
            }
            else {
                return { node: parentNode, parent: null };
            }
        }
        return { node: currentNode, parent: parentNode };
    }
    /**
     * Gets the line and column number from a position in the YAML string.
     */
    getLineAndColumnFromPositionForYaml(position, yamlContent) {
        if (position > yamlContent.length) {
            position = yamlContent.length - 1; // Adjust to the last valid position
        }
        let line = 1;
        let column = 1;
        let currentPos = 0;
        for (let i = 0; i < yamlContent.length; i++) {
            if (currentPos === position) {
                return { line, column };
            }
            currentPos++;
            if (yamlContent[i] === "\n") {
                line++;
                column = 1;
            }
            else {
                column++;
            }
        }
        return { line, column };
    }
    clearWorkflow() {
        this.workflow = new ASWorkflow_1.ASWorkflow();
    }
    validateWorkflowSteps(specification, invalidSteps) {
        var _a, _b, _c;
        return __awaiter(this, void 0, void 0, function* () {
            if (!((_a = specification === null || specification === void 0 ? void 0 : specification.workflows) === null || _a === void 0 ? void 0 : _a.length)) {
                return;
            }
            const { workflows: [{ steps }], } = specification;
            if (!steps) {
                return;
            }
            if (!Array.isArray(steps)) {
                return;
            }
            for (const [stepIndex, step] of steps.entries()) {
                //in here we are skipping invalid steps. we are not reading it
                if (invalidSteps && (invalidSteps === null || invalidSteps === void 0 ? void 0 : invalidSteps.includes(step.stepId))) {
                    return; // Skip this step and continue to the next iteration
                }
                const { stepId, description, parameters, onSuccess, onFailure, outputs, successCriteria, operationId, operationPath, requestBody, } = step;
                let baseUrl;
                let endpoint;
                let httpMethod;
                let openApidesc = "";
                let requestBodyContentType = "";
                let requestBodySchema = "";
                let apiResponses = {};
                let extractedOperationId;
                let apiServiceName;
                if (operationId || operationPath) {
                    let currentSourceDesc;
                    if (operationPath) {
                        const data = yield this.resolveOperationPath(operationPath, this.workflow.getSourceDescription());
                        extractedOperationId = this.getEndpointLastPart(data.endpoint);
                        currentSourceDesc = data;
                    }
                    else if (operationId) {
                        if (operationId.startsWith("$sourceDescriptions.")) {
                            //Extract description name and operation ID
                            const operationParts = operationId.match(/\$sourceDescriptions\.([^.]+)\.([^.]+)/);
                            if (!operationParts) {
                                throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_SRC_DESCRIPTION);
                            }
                            const sourceName = operationParts[1];
                            const operationIdValue = operationParts[2];
                            extractedOperationId = operationIdValue;
                            const sourceDescriptionObj = this.workflow
                                .getSourceDescription()
                                .getItemByName(sourceName);
                            if (!sourceDescriptionObj) {
                                throw new Error(ErrorConstants_1.ERROR_MESSAGES.SRC_DESC_NOT_FOUND.replace("${sourceKey}", sourceName));
                            }
                            const swaggerUrl = sourceDescriptionObj.getUrl();
                            const data = yield this.resolveOperationId(swaggerUrl, operationIdValue, sourceName);
                            currentSourceDesc = data;
                        }
                        else {
                            const sourceDescriptionObj = Array.from(this.workflow.getSourceDescription())[0];
                            const swaggerUrl = sourceDescriptionObj.getUrl();
                            extractedOperationId = operationId;
                            const data = yield this.resolveOperationId(swaggerUrl, operationId, sourceDescriptionObj.getName());
                            currentSourceDesc = data;
                        }
                    }
                    endpoint = currentSourceDesc === null || currentSourceDesc === void 0 ? void 0 : currentSourceDesc.endpoint;
                    httpMethod = currentSourceDesc === null || currentSourceDesc === void 0 ? void 0 : currentSourceDesc.method.toUpperCase();
                    openApidesc = currentSourceDesc === null || currentSourceDesc === void 0 ? void 0 : currentSourceDesc.description;
                    baseUrl = currentSourceDesc === null || currentSourceDesc === void 0 ? void 0 : currentSourceDesc.baseUrl;
                    apiResponses = currentSourceDesc === null || currentSourceDesc === void 0 ? void 0 : currentSourceDesc.responses;
                    apiServiceName = currentSourceDesc === null || currentSourceDesc === void 0 ? void 0 : currentSourceDesc.serviceName;
                    const openApiReqBody = currentSourceDesc === null || currentSourceDesc === void 0 ? void 0 : currentSourceDesc.requestBody;
                    if (openApiReqBody) {
                        requestBodyContentType = Object.keys(openApiReqBody.content)[0];
                        requestBodySchema =
                            (_b = openApiReqBody === null || openApiReqBody === void 0 ? void 0 : openApiReqBody.content[requestBodyContentType]) === null || _b === void 0 ? void 0 : _b.schema;
                    }
                }
                else {
                    baseUrl = step["x-baseUrl"];
                    endpoint = step["x-endpoint"];
                    httpMethod = step["x-method"];
                    apiServiceName = step["x-serviceName"];
                }
                const workflowStep = this.workflow.addWorkflowStep(stepId);
                workflowStep.setDescription(description);
                //validate and assign parameters
                if (parameters) {
                    //if parameters not an array stop loop
                    const isParameterArray = Array.isArray(parameters);
                    if (isParameterArray) {
                        parameters.forEach((param, index) => {
                            let isParameterValid = true;
                            const parameterValue = param === null || param === void 0 ? void 0 : param.value;
                            const validInTypes = Object.values(enums_1.INTypesEnums);
                            if (!validInTypes.includes(param === null || param === void 0 ? void 0 : param.in)) {
                                this.addErrorMessage(`/workflows/0/steps/${stepIndex}/parameters/${index}/in`, ErrorConstants_1.ERROR_MESSAGES.INVALID_PARAMETER_IN_TYPE.replace("${parameterName}", param === null || param === void 0 ? void 0 : param.name)
                                    .replace("${stepId}", stepId)
                                    .replace("${allowedTypes}", JSON.stringify(validInTypes)), { invalidParameter: param === null || param === void 0 ? void 0 : param.name });
                                isParameterValid = false;
                            }
                            const inputName = this.findInputsInString(param === null || param === void 0 ? void 0 : param.value)[0];
                            if (inputName) {
                                const isInputExist = this.workflow
                                    .getInputs()
                                    .find((input) => input.getName() === inputName);
                                if (!isInputExist) {
                                    this.addErrorMessage(`/workflows/0/steps/${stepIndex}/parameters/${index}/value`, ErrorConstants_1.ERROR_MESSAGES.WORKFLOW_INPUT_REF_INVALID.replace("${parameter}", param === null || param === void 0 ? void 0 : param.value).replace("${stepId}", stepId), { invalidParameter: param === null || param === void 0 ? void 0 : param.name });
                                    isParameterValid = false;
                                }
                            }
                            //check parameters have step output references and validate it
                            const stepRefs = this.isStepReferencesExists(param === null || param === void 0 ? void 0 : param.value);
                            if (stepRefs) {
                                const isValid = this.validateStepReference(param === null || param === void 0 ? void 0 : param.value, `/workflows/0/steps/${stepIndex}/parameters/${index}/value`, param === null || param === void 0 ? void 0 : param.name, stepId, enums_2.ASValidationContextType.PARAMETERS);
                                if (!isValid.status) {
                                    isParameterValid = false;
                                }
                            }
                            if ((param === null || param === void 0 ? void 0 : param.in) === enums_1.INTypesEnums.PATH) {
                                const isExist = this.isPathParameterExist(endpoint, param === null || param === void 0 ? void 0 : param.name);
                                if (!isExist) {
                                    this.addErrorMessage(`/workflows/0/steps/${stepIndex}/parameters/${index}/name`, ErrorConstants_1.ERROR_MESSAGES.PATH_PARAMETER_NOT_DEFINED_IN_URL.replace("${value}", param === null || param === void 0 ? void 0 : param.name)
                                        .replace("${url}", endpoint)
                                        .replace("${stepId}", stepId), { invalidParameter: param === null || param === void 0 ? void 0 : param.name });
                                    isParameterValid = false;
                                }
                            }
                            if (!isParameterValid) {
                                return;
                            }
                            const parameterInstance = workflowStep.addInputParameter(param === null || param === void 0 ? void 0 : param.name, param === null || param === void 0 ? void 0 : param.in, parameterValue);
                            parameterInstance.setWorkflowExpression(parameterValue);
                            const parameterType = this.findTypeForStepParameters(parameterValue, this.workflow);
                            if (parameterType)
                                parameterInstance.setType(parameterType);
                        });
                    }
                }
                if (successCriteria) {
                    for (const [criteriaIndex, criteriaObj] of successCriteria.entries()) {
                        const { condition, context, type } = criteriaObj;
                        let isExpression = true;
                        if (context || condition) {
                            const exprResult = ASWorkflowExpression_1.ASWorkflowExpression.isArazzoExpression(context || condition, enums_2.ASWorkflowContextType.SUCCESS_CRITERIA);
                            if (typeof exprResult === "object" &&
                                exprResult.success === false) {
                                isExpression = false;
                            }
                            else if (typeof exprResult === "boolean") {
                                isExpression = exprResult;
                            }
                        }
                        if (!isExpression) {
                            this.addErrorMessage(`/workflows/0/steps/${stepIndex}/successCriteria/${criteriaIndex}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace("${input}", context || condition).replace("${object}", "successCriteria"), { inValidCriteriaContext: context || condition });
                        }
                        if (type && !isExpression) {
                            if (!isExpression &&
                                type !== enums_1.ASWorkflowActionCriteriaEnums.JSONPATH &&
                                type !== enums_1.ASWorkflowActionCriteriaEnums.REGEX) {
                                this.addErrorMessage(`/workflows/0/steps/${stepIndex}/successCriteria/${criteriaIndex}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_CRITERIA_TYPE_SUCCESS_CRITERIA.replace("${type}", type), { invalidCriteriaType: type });
                                return;
                            }
                            if (type === enums_1.ASWorkflowActionCriteriaEnums.JSONPATH &&
                                condition &&
                                !isExpression) {
                                const isValid = this.isJsonPathValid(condition);
                                if (!isValid) {
                                    this.addErrorMessage(`/workflows/0/steps/${stepIndex}/successCriteria/${criteriaIndex}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_JSON_PATH.replace("${jsonpath}", condition).replace("${objectType}", "successCriteria"), { invalidRegex: condition });
                                }
                            }
                            if (type === enums_1.ASWorkflowActionCriteriaEnums.REGEX &&
                                condition &&
                                !isExpression) {
                                const isValid = this.isValidRegex(condition);
                                if (!isValid) {
                                    this.addErrorMessage(`/workflows/0/steps/${stepIndex}/successCriteria/${criteriaIndex}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_REG_EX.replace("${regex}", condition).replace("${objectType}", "successCriteria"), { invalidRegex: condition });
                                }
                            }
                        }
                        const successCriteria = workflowStep.addSuccessCriteria(condition, context, type);
                        if (isExpression) {
                            successCriteria.setWorkflowExpression(context || condition);
                        }
                    }
                }
                if (onSuccess) {
                    //if onSuccess not a array. stop the loop
                    const isOnSuccessArray = Array.isArray(onSuccess);
                    if (isOnSuccessArray) {
                        for (const [successIndex, success] of onSuccess.entries()) {
                            const { name, criteria, type, stepId } = success;
                            //check circular dependency
                            if (type === "goto" && stepId) {
                                const isCircularDependency = this.checkCircularDependency(steps, workflowStep.getStepId(), stepId, `/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}`, "onSuccess");
                                const isStepIdValid = this.validateNextStepIdSuccessAndFailure(stepId, steps, `/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}/stepId`, workflowStep.getStepId(), "onSuccess");
                                if (isCircularDependency || !isStepIdValid) {
                                    continue;
                                }
                            }
                            const successAction = workflowStep.addWorkflowAction("SUCCESS_ACTION", type, stepId);
                            successAction.setName(name);
                            //if criteria not a array. stop the loop
                            if (!Array.isArray(criteria)) {
                                continue;
                            }
                            criteria.forEach((crt, index) => {
                                let isExpression = true;
                                if ((crt === null || crt === void 0 ? void 0 : crt.context) || (crt === null || crt === void 0 ? void 0 : crt.condition)) {
                                    const exprResult = ASWorkflowExpression_1.ASWorkflowExpression.isArazzoExpression((crt === null || crt === void 0 ? void 0 : crt.context) || (crt === null || crt === void 0 ? void 0 : crt.condition), enums_2.ASWorkflowContextType.ON_SUCCESS);
                                    if (typeof exprResult === "object" &&
                                        exprResult.success === false) {
                                        isExpression = false;
                                    }
                                    else if (typeof exprResult === "boolean") {
                                        isExpression = exprResult;
                                    }
                                }
                                if (!isExpression) {
                                    this.addErrorMessage(`/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}/criteria/${index}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace("${input}", (crt === null || crt === void 0 ? void 0 : crt.context) || (crt === null || crt === void 0 ? void 0 : crt.condition)).replace("${object}", "onSuccess"), { inValidCriteriaContext: (crt === null || crt === void 0 ? void 0 : crt.context) || (crt === null || crt === void 0 ? void 0 : crt.condition) });
                                }
                                if (!isExpression && (crt === null || crt === void 0 ? void 0 : crt.type)) {
                                    if (!isExpression &&
                                        (crt === null || crt === void 0 ? void 0 : crt.type) !== enums_1.ASWorkflowActionCriteriaEnums.JSONPATH &&
                                        (crt === null || crt === void 0 ? void 0 : crt.type) !== enums_1.ASWorkflowActionCriteriaEnums.REGEX) {
                                        this.addErrorMessage(`/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}/criteria/${index}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_CRITERIA_TYPE.replace("${type}", crt === null || crt === void 0 ? void 0 : crt.type).replace("${actionName}", "onSuccess"), { invalidCriteriaType: crt === null || crt === void 0 ? void 0 : crt.type });
                                    }
                                }
                                if (!isExpression &&
                                    (crt === null || crt === void 0 ? void 0 : crt.type) === enums_1.ASWorkflowActionCriteriaEnums.REGEX &&
                                    (crt === null || crt === void 0 ? void 0 : crt.condition)) {
                                    const isValid = this.isValidRegex(crt === null || crt === void 0 ? void 0 : crt.condition);
                                    if (!isValid) {
                                        this.addErrorMessage(`/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}/criteria/${index}/condition`, ErrorConstants_1.ERROR_MESSAGES.INVALID_REG_EX.replace("${regex}", crt === null || crt === void 0 ? void 0 : crt.condition).replace("${objectType}", "onSuccess"), { invalidRegex: crt === null || crt === void 0 ? void 0 : crt.condition });
                                    }
                                }
                                if (!isExpression &&
                                    (crt === null || crt === void 0 ? void 0 : crt.type) === enums_1.ASWorkflowActionCriteriaEnums.JSONPATH &&
                                    (crt === null || crt === void 0 ? void 0 : crt.condition)) {
                                    const isValid = this.isJsonPathValid(crt === null || crt === void 0 ? void 0 : crt.condition);
                                    if (!isValid) {
                                        this.addErrorMessage(`/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}/criteria/${index}/condition`, ErrorConstants_1.ERROR_MESSAGES.INVALID_JSON_PATH.replace("${jsonpath}", crt === null || crt === void 0 ? void 0 : crt.condition).replace("${objectType}", "onSuccess"), { invalidRegex: crt === null || crt === void 0 ? void 0 : crt.condition });
                                    }
                                }
                                const onSuccessCriteria = successAction.addCriteria(crt === null || crt === void 0 ? void 0 : crt.context, crt === null || crt === void 0 ? void 0 : crt.condition, crt === null || crt === void 0 ? void 0 : crt.type);
                                if (isExpression) {
                                    onSuccessCriteria.setWorkflowExpression((crt === null || crt === void 0 ? void 0 : crt.context) || (crt === null || crt === void 0 ? void 0 : crt.condition));
                                }
                            });
                        }
                    }
                }
                if (onFailure) {
                    //if onFailure not a array. stop the loop
                    const isOnFailureArray = Array.isArray(onFailure);
                    if (isOnFailureArray) {
                        for (const [failureIndex, failureObj] of onFailure.entries()) {
                            const { name, criteria, type, stepId, retryAfter, retryLimit } = failureObj;
                            //check circular dependency
                            if (type === "goto" && stepId) {
                                const isCircularDependency = this.checkCircularDependency(steps, workflowStep.getStepId(), stepId, `/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}`, "onFailure");
                                const isStepIdValid = this.validateNextStepIdSuccessAndFailure(stepId, steps, `/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}/stepId`, workflowStep.getStepId(), "onFailure");
                                if (isCircularDependency || !isStepIdValid) {
                                    continue;
                                }
                            }
                            const failureAction = workflowStep.addWorkflowAction("FAILURE_ACTION", type, stepId);
                            failureAction.setName(name);
                            if (failureAction instanceof ASWorkflowFailureAction_1.ASWorkflowFailureAction) {
                                failureAction.setRetryLimit(retryLimit);
                                failureAction.setRetryAfter(retryAfter);
                            }
                            if (!Array.isArray(criteria)) {
                                continue;
                            }
                            criteria.forEach((crt, index) => {
                                let isExpression = true;
                                if ((crt === null || crt === void 0 ? void 0 : crt.context) || (crt === null || crt === void 0 ? void 0 : crt.condition)) {
                                    const exprResult = ASWorkflowExpression_1.ASWorkflowExpression.isArazzoExpression((crt === null || crt === void 0 ? void 0 : crt.context) || (crt === null || crt === void 0 ? void 0 : crt.condition), enums_2.ASWorkflowContextType.ON_FAILURE);
                                    if (typeof exprResult === "object" &&
                                        exprResult.success === false) {
                                        isExpression = false;
                                    }
                                    else if (typeof exprResult === "boolean") {
                                        isExpression = exprResult;
                                    }
                                }
                                if (!isExpression) {
                                    this.addErrorMessage(`/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}/criteria/${index}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace("${input}", (crt === null || crt === void 0 ? void 0 : crt.context) || (crt === null || crt === void 0 ? void 0 : crt.condition)).replace("${object}", "onFailure"), { inValidCriteriaContext: (crt === null || crt === void 0 ? void 0 : crt.context) || (crt === null || crt === void 0 ? void 0 : crt.condition) });
                                }
                                if ((crt === null || crt === void 0 ? void 0 : crt.type) && !isExpression) {
                                    if ((crt === null || crt === void 0 ? void 0 : crt.type) !== enums_1.ASWorkflowActionCriteriaEnums.JSONPATH &&
                                        (crt === null || crt === void 0 ? void 0 : crt.type) !== enums_1.ASWorkflowActionCriteriaEnums.REGEX) {
                                        this.addErrorMessage(`/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}/criteria/${index}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_CRITERIA_TYPE.replace("${type}", crt === null || crt === void 0 ? void 0 : crt.type).replace("${actionName}", "onFailure"), { invalidCriteriaType: crt === null || crt === void 0 ? void 0 : crt.type });
                                    }
                                }
                                if (!isExpression &&
                                    (crt === null || crt === void 0 ? void 0 : crt.type) === enums_1.ASWorkflowActionCriteriaEnums.REGEX &&
                                    (crt === null || crt === void 0 ? void 0 : crt.condition)) {
                                    const isValid = this.isValidRegex(crt === null || crt === void 0 ? void 0 : crt.condition);
                                    if (!isValid) {
                                        this.addErrorMessage(`/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}/criteria/${index}/condition`, ErrorConstants_1.ERROR_MESSAGES.INVALID_REG_EX.replace("${regex}", crt === null || crt === void 0 ? void 0 : crt.condition).replace("${objectType}", "onFailure"), { invalidRegex: crt === null || crt === void 0 ? void 0 : crt.condition });
                                    }
                                }
                                if (!isExpression &&
                                    (crt === null || crt === void 0 ? void 0 : crt.type) === enums_1.ASWorkflowActionCriteriaEnums.JSONPATH &&
                                    (crt === null || crt === void 0 ? void 0 : crt.condition)) {
                                    const isValid = this.isJsonPathValid(crt === null || crt === void 0 ? void 0 : crt.condition);
                                    if (!isValid) {
                                        this.addErrorMessage(`/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}/criteria/${index}/condition`, ErrorConstants_1.ERROR_MESSAGES.INVALID_JSON_PATH.replace("${jsonpath}", crt === null || crt === void 0 ? void 0 : crt.condition).replace("${objectType}", "onFailure"), { invalidRegex: crt === null || crt === void 0 ? void 0 : crt.condition });
                                    }
                                }
                                const onFailureCriteria = failureAction.addCriteria(crt === null || crt === void 0 ? void 0 : crt.context, crt === null || crt === void 0 ? void 0 : crt.condition, crt === null || crt === void 0 ? void 0 : crt.type);
                                if (isExpression) {
                                    onFailureCriteria.setWorkflowExpression((crt === null || crt === void 0 ? void 0 : crt.context) || (crt === null || crt === void 0 ? void 0 : crt.condition));
                                }
                            });
                        }
                    }
                }
                if (outputs) {
                    const asOutput = new ASOutput_1.ASOutput();
                    Object.keys(outputs).forEach((key) => {
                        const outputParaString = outputs[key];
                        const splittedOutputValues = this.splitOutputInfo(outputParaString);
                        const splitDataArr = splittedOutputValues === null || splittedOutputValues === void 0 ? void 0 : splittedOutputValues.values;
                        const outputPath = `/workflows/0/steps/${stepIndex}/outputs/${key}`;
                        let isExpression = true;
                        const exprResult = ASWorkflowExpression_1.ASWorkflowExpression.isArazzoExpression(outputParaString, enums_2.ASWorkflowContextType.OUTPUTS);
                        if (typeof exprResult === "object" && exprResult.success === false) {
                            isExpression = false;
                        }
                        else if (typeof exprResult === "boolean") {
                            isExpression = exprResult;
                        }
                        if (!isExpression) {
                            this.addErrorMessage(outputPath, ErrorConstants_1.ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace("${input}", outputParaString).replace("${object}", stepId), { invalidOutput: outputParaString });
                            this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
                            return;
                        }
                        if (!isExpression && !splitDataArr) {
                            this.addErrorMessage(outputPath, ErrorConstants_1.ERROR_MESSAGES.INVALID_STEP_OUTPUT_FORMAT.replace("${output}", outputParaString).replace("${stepId}", stepId), { invalidOutput: outputParaString });
                            this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
                            return;
                        }
                        if (isExpression && (0, ASWorkflowExpression_1.isJsonataExpression)(outputParaString)) {
                            const foundedStepReferences = this.findStepReferencesInExpression(outputParaString);
                            foundedStepReferences.forEach((reference) => {
                                const { status } = this.validateStepReference(reference, outputPath, key, stepId, "step output");
                                if (!status) {
                                    this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
                                }
                            });
                            const foundedInputReferences = this.findInputsInString(outputParaString);
                            foundedInputReferences.forEach((reference) => {
                                const isExist = this.workflow
                                    .getInputs()
                                    .find((input) => input.getName() === reference);
                                if (!isExist) {
                                    this.addErrorMessage(outputPath, ErrorConstants_1.ERROR_MESSAGES.WORKFLOW_STEP_OUTPUT_INPUT_REF_EXPR_INVALID.replace("${reference}", reference)
                                        .replace("${stepId}", stepId)
                                        .replace("${key}", key), { invalidOutput: outputParaString });
                                    this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
                                }
                            });
                        }
                        const outputIn = splitDataArr && splitDataArr.length > 0 ? splitDataArr[0] : "";
                        const inType = splitDataArr && splitDataArr.length > 0
                            ? splitDataArr[1]
                            : enums_1.INTypesEnums.EXPRESSION;
                        const objRef = splitDataArr && splitDataArr.length > 0 ? splitDataArr[2] : "";
                        const isObjectRefJsonPathModifier = objRef.startsWith("{") && objRef.endsWith("}");
                        let value = "";
                        if (!objRef) {
                            value = outputIn;
                        }
                        else if (isObjectRefJsonPathModifier) {
                            value = `${objRef}`;
                        }
                        else if ((splittedOutputValues &&
                            splittedOutputValues.type === "jsonPointer") ||
                            (splittedOutputValues &&
                                splittedOutputValues.arrayIndexElementFound)) {
                            value = `${outputIn}${objRef}`;
                        }
                        else {
                            value = `${outputIn}.${objRef}`;
                        }
                        if (!isExpression && outputIn !== "$response") {
                            this.addErrorMessage(outputPath, ErrorConstants_1.ERROR_MESSAGES.OUTPUT_VALUE_START_ERR.replace("${output}", outputParaString).replace("${stepId}", stepId), { invalidOutput: outputParaString });
                            this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
                            return;
                        }
                        const validInTypes = Object.values(enums_1.INTypesEnums);
                        if (!isExpression && !validInTypes.includes(inType)) {
                            this.addErrorMessage(`/workflows/0/steps/${stepIndex}/outputs/${key}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_IN_TYPE.replace("${output}", outputParaString)
                                .replace("${stepId}", stepId)
                                .replace("${allowedTypes}", JSON.stringify(validInTypes)), { invalidOutput: outputParaString });
                            this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
                            return;
                        }
                        // Validate path against schema if it's a $response.body reference
                        // Commenting out the validation against JSON Pointer or JSONPath because we need to handle it using a warning.
                        // The current error validations are triggering unwanted errors, so we are temporarily commenting this out
                        // until we come up with a proper warning-based solution.
                        // if (
                        //   outputParaString.startsWith("$response.body.") ||
                        //   outputParaString.startsWith("$response.body#/")
                        // ) {
                        //   // let pathToValidate = "";
                        //   // let notation: "dot" | "jsonPointer" = "dot";
                        //   // let isArrayAccess = false;
                        //   if (outputParaString.startsWith("$response.body.")) {
                        //     // Extract path after $response.body.
                        //     // pathToValidate = outputParaString.substring(
                        //     //   "$response.body.".length
                        //     // );
                        //     // notation = "dot";
                        //     // // Check if path includes array access like [0], [1], etc.
                        //     // isArrayAccess = /\[\d+\]/.test(pathToValidate);
                        //   } else if (outputParaString.startsWith("$response.body#/")) {
                        //     // Extract path after $response.body#/
                        //     // pathToValidate = outputParaString.substring(
                        //     //   "$response.body#/".length
                        //     // );
                        //     // notation = "jsonPointer";
                        //     // isArrayAccess = false;
                        //   }
                        //   // Only validate if we have a path to check and API responses
                        //   // if (pathToValidate && Object.keys(apiResponses).length > 0) {
                        //   //   const responseArray: ASResponse[] = Object.keys(apiResponses).map(
                        //   //     (statusCode) => {
                        //   //       const response = new ASResponse();
                        //   //       response.setCode(statusCode === "default" ? "0" : statusCode);
                        //   //       response.setSchema(
                        //   //         apiResponses[statusCode] as ASConfigObject
                        //   //       );
                        //   //       return response;
                        //   //     }
                        //   //   );
                        //   //   const pathIsAvailable = this.checkPathAvailable(
                        //   //     responseArray,
                        //   //     pathToValidate,
                        //   //     notation,
                        //   //     isArrayAccess
                        //   //   );
                        //   //   if (!pathIsAvailable) {
                        //   //     this.addErrorMessage(
                        //   //       `/workflows/0/steps/${stepIndex}/outputs/${key}`,
                        //   //       ERROR_MESSAGES.WF_OUTPUT_PATH_INVALID.replace(
                        //   //         "${output}",
                        //   //         outputParaString
                        //   //       ).replace("${path}", pathToValidate),
                        //   //       { invalidPath: pathToValidate }
                        //   //     );
                        //   //     this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
                        //   //     return;
                        //   //   }
                        //   // }
                        // }
                        const outputParameter = asOutput.addOutputParameter(key, inType, value);
                        if (isExpression) {
                            outputParameter.setWorkflowExpression(outputParaString);
                        }
                        if (operationPath || operationId) {
                            const successSchema = this.identifySuccessSchema(apiResponses);
                            if (successSchema) {
                                const outputType = this.findTypeFromJsonSchema(successSchema, inType, objRef ? objRef : value);
                                outputType &&
                                    outputParameter.setType(__1.ASUtils.dataTypeWrapper(outputType));
                            }
                        }
                    });
                    workflowStep.setOutput(asOutput);
                }
                //ASApi instantiation
                const asApiInstance = new ASApi_1.ASApi();
                openApidesc && asApiInstance.setDescription(openApidesc);
                extractedOperationId &&
                    asApiInstance.setOperationId(extractedOperationId);
                asApiInstance.setEndpoint(endpoint);
                asApiInstance.setMethod(httpMethod);
                const reqBody = new ASRequest_1.ASRequest();
                requestBodyContentType && reqBody.setContentType(requestBodyContentType);
                requestBodySchema &&
                    reqBody.setSchema(requestBodySchema);
                asApiInstance.setRequestBody(reqBody);
                Object.keys(apiResponses).forEach((key) => {
                    const response = new ASResponse_1.ASResponse();
                    let statusCode = "";
                    // The B/E service only accepts numbers. Because of this, when we get statusCode as default, we set it to 0.
                    if (key === "default") {
                        statusCode = "0";
                    }
                    else {
                        statusCode = key;
                    }
                    response.setCode(statusCode);
                    response.setSchema(apiResponses[key]);
                    asApiInstance.setResponses(response);
                });
                const asServiceInstance = new ASService_1.ASService();
                apiServiceName &&
                    asServiceInstance.setName(__1.ASUtils.toCamelCase(apiServiceName));
                asServiceInstance.setBaseUrl(baseUrl);
                asApiInstance.setParent(asServiceInstance);
                workflowStep.setApi(asApiInstance);
                //if requestBody available, then we are converting requestBody to step parameter
                //new logic to handle all cases in requestBody
                if (requestBody) {
                    if (requestBody === null || requestBody === void 0 ? void 0 : requestBody.contentType) {
                        workflowStep.addInputParameter("Content-Type", "header", requestBody === null || requestBody === void 0 ? void 0 : requestBody.contentType);
                    }
                    if (requestBody === null || requestBody === void 0 ? void 0 : requestBody.payload) {
                        let payload = requestBody.payload;
                        if ((requestBody === null || requestBody === void 0 ? void 0 : requestBody.contentType) === "application/x-www-form-urlencoded" &&
                            typeof payload === "string") {
                            // ✅ Parse the URL-encoded string
                            const params = new URLSearchParams(payload);
                            // ✅ Iterate over key-value pairs and add them as input parameters
                            params.forEach((value, key) => {
                                workflowStep.addInputParameter(key, "body", value);
                            });
                        }
                        else if (typeof payload === "string" && payload.startsWith("$")) {
                            const valueParts = this.extractPartsRequestParts(payload);
                            let parameterName = "";
                            let parameterDataType;
                            const parameterValue = payload;
                            let isExpression = true;
                            if (parameterValue) {
                                const exprResult = ASWorkflowExpression_1.ASWorkflowExpression.isArazzoExpression(parameterValue, enums_2.ASWorkflowContextType.PARAMETERS);
                                if (typeof exprResult === "object" &&
                                    exprResult.success === false) {
                                    isExpression = false;
                                }
                                else if (typeof exprResult === "boolean") {
                                    isExpression = exprResult;
                                }
                            }
                            if (!isExpression) {
                                this.addErrorMessage(`/workflows/0/steps/${stepIndex}/requestBody/payload`, ErrorConstants_1.ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace("${input}", payload).replace("${object}", stepId), { invalidParameter: payload });
                            }
                            if (valueParts[0] === "inputs") {
                                parameterName = valueParts[1];
                                const inputData = this.workflow
                                    .getInputs()
                                    .find((input) => input.getName() === valueParts[1]);
                                if (isExpression && !inputData) {
                                    this.addErrorMessage(`/workflows/0/steps/${stepIndex}/requestBody/payload`, ErrorConstants_1.ERROR_MESSAGES.WORKFLOW_REQ_BODY_INPUT_REF_INVALID.replace("${parameter}", payload).replace("${stepId}", stepId), { invalidParameter: payload });
                                }
                                if (inputData) {
                                    parameterDataType = inputData.getType();
                                }
                            }
                            else if (isExpression && valueParts[0] === "steps") {
                                this.validateStepReference(parameterValue, `/workflows/0/steps/${stepIndex}/requestBody/payload`, payload, stepId, enums_2.ASValidationContextType.REQUEST_BODY);
                                //get data type
                            }
                            else {
                                return;
                            }
                            const parameterInstance = workflowStep.addInputParameter(parameterName, "body", parameterValue);
                            if (parameterDataType) {
                                parameterInstance.setType(parameterDataType);
                            }
                            if (isExpression) {
                                parameterInstance.setWorkflowExpression(parameterValue);
                            }
                        }
                        else {
                            payload =
                                typeof requestBody.payload === "string" &&
                                    ((_c = requestBody === null || requestBody === void 0 ? void 0 : requestBody.payload) === null || _c === void 0 ? void 0 : _c.startsWith("{"))
                                    ? this.isMultiline(requestBody.payload)
                                        ? JSON.parse(requestBody.payload.trim())
                                        : JSON.parse(requestBody.payload)
                                    : requestBody.payload;
                            const replacements = requestBody === null || requestBody === void 0 ? void 0 : requestBody.replacements;
                            if (replacements) {
                                if (Array.isArray(replacements)) {
                                    const patchArr = replacements
                                        .filter((replace, index) => {
                                        // Check if the target is a valid JSONPath expression
                                        const target = replace === null || replace === void 0 ? void 0 : replace.target;
                                        let isExpression = true;
                                        if (target) {
                                            const exprResult = ASWorkflowExpression_1.ASWorkflowExpression.isArazzoExpression(target, enums_2.ASWorkflowContextType.PARAMETERS);
                                            if (typeof exprResult === "object" &&
                                                exprResult.success === false) {
                                                isExpression = false;
                                            }
                                            else if (typeof exprResult === "boolean") {
                                                isExpression = exprResult;
                                            }
                                        }
                                        if (!isExpression) {
                                            this.addErrorMessage(`/workflows/0/steps/${stepIndex}/requestBody/replacements/${index}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace("${input}", target).replace("${object}", stepId), { invalidParameter: target });
                                        }
                                        // If target contains '.' or '[', it likely means it's a JSONPath expression
                                        const isJsonPath = target &&
                                            (target.includes(".") || target.includes("[*]"));
                                        if (isJsonPath) {
                                            this.addErrorMessage(`/workflows/0/steps/${stepIndex}/requestBody/replacements/${index}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_REPLACE_TARGET.replace("${target}", target), { invalidFormat: "target" });
                                        }
                                        // If it's a JSONPath, do not include it in the patch array
                                        return !isJsonPath;
                                    })
                                        .map((replace) => ({
                                        op: "replace",
                                        path: replace === null || replace === void 0 ? void 0 : replace.target,
                                        value: replace === null || replace === void 0 ? void 0 : replace.value,
                                    }));
                                    if (patchArr.length > 0) {
                                        const patched = (0, fast_json_patch_1.applyPatch)(payload, JSON.parse(JSON.stringify(patchArr)) // To prevent mutation of patchArr
                                        ).newDocument;
                                        payload = patched;
                                    }
                                }
                            }
                            if (typeof payload === "object" && payload !== null) {
                                const processPayload = (data, parentKey = "") => {
                                    if (Array.isArray(data)) {
                                        data.forEach((element, index) => {
                                            const fullKey = parentKey
                                                ? `${parentKey}[${index}]`
                                                : `[${index}]`;
                                            const parameterValue = this.processValue(element); // Extract value into a variable
                                            let isExpression = true;
                                            if (parameterValue &&
                                                typeof parameterValue === "string" &&
                                                parameterValue !== null) {
                                                const exprResult = ASWorkflowExpression_1.ASWorkflowExpression.isArazzoExpression(parameterValue, enums_2.ASWorkflowContextType.PARAMETERS);
                                                if (typeof exprResult === "object" &&
                                                    exprResult.success === false) {
                                                    isExpression = false;
                                                }
                                                else if (typeof exprResult === "boolean") {
                                                    isExpression = exprResult;
                                                }
                                            }
                                            if (!isExpression) {
                                                this.addErrorMessage(`/workflows/0/steps/${stepIndex}/requestBody/payload`, ErrorConstants_1.ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace("${input}", parameterValue).replace("${object}", stepId), { invalidParameter: parameterValue });
                                            }
                                            let parameterType = "";
                                            if (typeof element === "object" && element !== null) {
                                                processPayload(element, fullKey);
                                            }
                                            else {
                                                const valueParts = this.extractPartsRequestParts(parameterValue);
                                                if (valueParts[0] === "inputs") {
                                                    const inputData = this.workflow
                                                        .getInputs()
                                                        .find((input) => input.getName() === valueParts[1]);
                                                    if (isExpression && !inputData) {
                                                        this.addErrorMessage(`/workflows/0/steps/${stepIndex}/requestBody/payload`, ErrorConstants_1.ERROR_MESSAGES.WORKFLOW_REQ_BODY_INPUT_REF_INVALID.replace("${parameter}", parameterValue).replace("${stepId}", stepId), { invalidParameter: parameterValue });
                                                    }
                                                    if (inputData) {
                                                        parameterType = inputData.getType();
                                                    }
                                                }
                                                else if (valueParts[0] === "steps") {
                                                    const isValidReference = this.validateStepReference(parameterValue, `/workflows/0/steps/${stepIndex}/requestBody/payload`, "", stepId, enums_2.ASValidationContextType.REQUEST_BODY);
                                                    if (isValidReference.status &&
                                                        isValidReference.outputDataType) {
                                                        parameterType = isValidReference.outputDataType;
                                                    }
                                                }
                                                else {
                                                    parameterType = this.identifyType(parameterValue);
                                                }
                                                const parameterInstance = workflowStep.addInputParameter(fullKey, "body", parameterValue);
                                                if (parameterType) {
                                                    parameterInstance.setType(parameterType);
                                                }
                                                if (isExpression) {
                                                    parameterInstance.setWorkflowExpression(parameterValue);
                                                }
                                            }
                                        });
                                    }
                                    else {
                                        Object.keys(data).forEach((key) => {
                                            const fullKey = parentKey ? `${parentKey}.${key}` : key;
                                            const parameterValue = this.processValue(data[key]); // Extract value into a variable
                                            let isExpression = true;
                                            if (parameterValue &&
                                                typeof parameterValue === "string" &&
                                                parameterValue !== null) {
                                                const exprResult = ASWorkflowExpression_1.ASWorkflowExpression.isArazzoExpression(parameterValue, enums_2.ASWorkflowContextType.PARAMETERS);
                                                if (typeof exprResult === "object" &&
                                                    exprResult.success === false) {
                                                    isExpression = false;
                                                }
                                                else if (typeof exprResult === "boolean") {
                                                    isExpression = exprResult;
                                                }
                                            }
                                            if (!isExpression) {
                                                this.addErrorMessage(`/workflows/0/steps/${stepIndex}/requestBody/payload/${key}`, ErrorConstants_1.ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace("${input}", parameterValue).replace("${object}", stepId), { invalidParameter: parameterValue });
                                            }
                                            let parameterType;
                                            if (typeof data[key] === "object" && data[key] !== null) {
                                                processPayload(data[key], fullKey);
                                            }
                                            else {
                                                const valueParts = this.extractPartsRequestParts(parameterValue);
                                                if (valueParts[0] === "inputs") {
                                                    const inputData = this.workflow
                                                        .getInputs()
                                                        .find((input) => input.getName() === valueParts[1]);
                                                    if (isExpression && !inputData) {
                                                        this.addErrorMessage(`/workflows/0/steps/${stepIndex}/requestBody/payload/${key}`, ErrorConstants_1.ERROR_MESSAGES.WORKFLOW_REQ_BODY_INPUT_REF_INVALID.replace("${parameter}", parameterValue).replace("${stepId}", stepId), { invalidParameter: parameterValue });
                                                    }
                                                    if (inputData) {
                                                        parameterType = inputData.getType();
                                                    }
                                                }
                                                else if (valueParts[0] === "steps") {
                                                    const isValidReference = this.validateStepReference(parameterValue, `/workflows/0/steps/${stepIndex}/requestBody/payload/${key}`, key, stepId, "requestBody");
                                                    if (isValidReference.status &&
                                                        isValidReference.outputDataType) {
                                                        parameterType =
                                                            isValidReference.outputDataType;
                                                    }
                                                }
                                                else {
                                                    parameterType = this.identifyType(parameterValue);
                                                }
                                                const parameterInstance = workflowStep.addInputParameter(fullKey, "body", parameterValue);
                                                if (parameterType) {
                                                    parameterInstance.setType(parameterType);
                                                }
                                                if (isExpression) {
                                                    parameterInstance.setWorkflowExpression(parameterValue);
                                                }
                                            }
                                        });
                                    }
                                };
                                // Start processing with your payload
                                processPayload(payload);
                            }
                            else {
                                this.addErrorMessage(`/workflows/0/steps/${stepIndex}/requestBody/payload`, "Unexpected requestBody payload format detected. Please ensure the requestBody follows the acceptable structure like JSON", { invalidFormat: "requestBody" });
                            }
                        }
                    }
                }
                //this code part implemented for check all path params are defined under parameters or not
                this.checkAllPathParamsAreDefined(endpoint, stepIndex, workflowStep, parameters);
            }
        });
    }
    validateStepReference(value, path, key, stepId, objectType) {
        var _a, _b;
        const isValidReference = this.isValidStepReference(value);
        if (!isValidReference) {
            this.addErrorMessage(path, ErrorConstants_1.ERROR_MESSAGES.INVALID_STEP_REF_FORMAT.replace("${output}", value)
                .replace("${stepId}", stepId)
                .replace("${object}", objectType), { invalidStepReference: value });
            return { status: false, outputDataType: "string" };
        }
        else {
            const extractedData = __1.ASUtils.extractStepOutputReference(value);
            const stepIdRef = extractedData.stepId;
            const outputParameterName = extractedData.variable;
            const step = this.workflow
                .getWorkflowSteps()
                .find((step) => step.getStepId() === stepIdRef);
            if (!step) {
                if (stepId === enums_2.ASValidationContextType.WORKFLOW_OUTPUT &&
                    objectType === enums_2.ASValidationContextType.WORKFLOW_OUTPUT_DISPLAY) {
                    this.addErrorMessage(path, ErrorConstants_1.ERROR_MESSAGES.WORKFLOW_OUTPUT_STEP_REF_ERR.replace("${reference}", value).replace("${key}", key), { invalidStepReference: value });
                }
                else {
                    this.addErrorMessage(path, ErrorConstants_1.ERROR_MESSAGES.STEP_REFERENCE_INVALID.replace("${reference}", value)
                        .replace("${stepId}", stepId)
                        .replace("${type}", objectType)
                        .replace("${key}", objectType === "requestBody" ? "" : `under '${key}'`)
                        .replace("${stepIdOrOutput}", "step name")
                        .replace("${stepIdOrOutput}", "step name"), { invalidStepReference: value });
                }
                return { status: false, outputDataType: "string" };
            }
            else {
                const stepOutputs = step.getOutput();
                const stepOutputData = stepOutputs
                    .getParameters()
                    .find((para) => para.getName() === outputParameterName);
                if (!stepOutputData) {
                    if (stepId === enums_2.ASValidationContextType.WORKFLOW_OUTPUT &&
                        objectType === enums_2.ASValidationContextType.WORKFLOW_OUTPUT_DISPLAY) {
                        this.addErrorMessage(path, ErrorConstants_1.ERROR_MESSAGES.WORKFLOW_OUTPUT_STEP_REF_ERR.replace("${reference}", value)
                            .replace("${key}", key)
                            .replace("name", "output")
                            .replace("name", "output"), { invalidStepReference: value });
                    }
                    else {
                        this.addErrorMessage(path, ErrorConstants_1.ERROR_MESSAGES.STEP_REFERENCE_INVALID.replace("${reference}", value)
                            .replace("${stepId}", stepId)
                            .replace("${type}", objectType)
                            .replace("${key}", objectType === "requestBody" ? "" : `under '${key}'`)
                            .replace("${stepIdOrOutput}", "step output value")
                            .replace("${stepIdOrOutput}", "step name"), { invalidStepReference: value });
                    }
                    return { status: false, outputDataType: "string" };
                }
                else {
                    // Validate path if it exists in the extracted data
                    if (extractedData.path) {
                        const responses = step.getApi().getResponses();
                        if (responses) {
                            let pathToValidate = extractedData.path;
                            // Check if stepOutputData is body type and value starts with $response. or $response#
                            if (stepOutputData.getInType() === "body" &&
                                stepOutputData.getValue()) {
                                const outputValue = stepOutputData.getValue();
                                if (outputValue.startsWith("$response.") ||
                                    outputValue.startsWith("$response#")) {
                                    // Extract the prefix ($response. or $response#)
                                    const prefixMatch = outputValue.match(/^(\$response[.#])/);
                                    if (prefixMatch) {
                                        pathToValidate =
                                            outputValue.substring(prefixMatch[0].length) +
                                                extractedData.path;
                                    }
                                    const prefix = outputValue.startsWith("$response.")
                                        ? "$response.body"
                                        : "$response.body#";
                                    const exprResult = ASWorkflowExpression_1.ASWorkflowExpression.isArazzoExpression(prefix + pathToValidate, enums_2.ASWorkflowContextType.OUTPUTS);
                                    // Handle expression validation errors
                                    if (typeof exprResult === "object" &&
                                        exprResult.success === false) {
                                        this.addErrorMessage(path, ErrorConstants_1.ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace("${input}", pathToValidate).replace("${object}", objectType), {
                                            invalidStepReference: value,
                                            expressionError: exprResult.error || "",
                                        });
                                        return { status: false, outputDataType: "string" };
                                    }
                                }
                            }
                            const pathIsAvailable = this.checkPathAvailable(responses, pathToValidate, extractedData.notation, extractedData.variablesTypeIsArray);
                            if (!pathIsAvailable) {
                                this.addErrorMessage(path, ((_b = (_a = ErrorConstants_1.ERROR_MESSAGES.WF_OUTPUT_PATH_INVALID) === null || _a === void 0 ? void 0 : _a.replace("${output}", value)) === null || _b === void 0 ? void 0 : _b.replace("${path}", extractedData.path)) ||
                                    `Invalid path '${extractedData.path}' in step reference '${value}' for ${objectType}`, {
                                    invalidStepReference: value,
                                    invalidPath: extractedData.path,
                                });
                                return { status: false, outputDataType: "string" };
                            }
                        }
                    }
                    //get step output data type from instance
                    return {
                        status: true,
                        outputDataType: stepOutputData.getType(),
                    };
                }
            }
        }
    }
    //to check given regex is valid or not
    isValidRegex(pattern) {
        try {
            if (pattern.startsWith("$")) {
                return false;
            }
            new RegExp(pattern);
            return true;
        }
        catch (error) {
            return false;
        }
    }
    isJsonPathValid(path) {
        if (/\.?count\s*\(\s*[^)]*\s*\)/.test(path)) {
            // Not supporting the count
            return false;
        }
        try {
            const { query } = require("jsonpath-rfc9535");
            query({}, path);
            return true;
        }
        catch (err) {
            return false;
        }
    }
    checkAllPathParamsAreDefined(url, stepIndex, step, parameterObj) {
        // Regular expression to match path parameters in curly braces
        const regex = /{([^}]+)}/g;
        const matches = [];
        let match;
        // Loop through all matches in the URL
        while ((match = regex.exec(url)) !== null) {
            // The match[1] is the content inside the curly braces (the path parameter)
            matches.push(match[1]);
        }
        //filter all path params
        const parameters = step
            .getParameters()
            .filter((parameter) => parameter.getInType() === enums_1.INTypesEnums.PATH);
        for (const path of matches) {
            const isExist = parameters.find((param) => param.getName() === path);
            if (!isExist) {
                this.addErrorMessage(`/workflows/0/steps/${stepIndex}${parameterObj ? "/parameters" : "/stepId"}`, ErrorConstants_1.ERROR_MESSAGES.PLEASE_DEFINE_PATH_PARAMETER.replace("${endpoint}", url).replace("${stepId}", step.getStepId()));
            }
        }
    }
    isPathParameterExist(url, value) {
        // Regular expression to match path parameters inside curly braces
        const regex = /{([^}]+)}/g;
        let match;
        // Loop through all matches (path parameters) in the URL
        while ((match = regex.exec(url)) !== null) {
            const paramName = match[1]; // The parameter name inside curly braces
            if (paramName === value) {
                return true; // If we find a match, return true
            }
        }
        return false; // If no match is found, return false
    }
    validateNextStepIdSuccessAndFailure(stepId, steps, path, originalStepId, objectType) {
        const isStepIdExist = steps.find((step) => step.stepId === stepId);
        if (!isStepIdExist) {
            this.addErrorMessage(path, ErrorConstants_1.ERROR_MESSAGES.INVALID_STEP_ID_IN_SUCCESS_FAILURE_OBJ.replace("${stepId}", stepId)
                .replace("${objectType}", objectType)
                .replace("${originalStep}", originalStepId));
            return false;
        }
        return true;
    }
    processValue(value) {
        if (typeof value === "string" &&
            value.startsWith("{") &&
            value.endsWith("}")) {
            return value.slice(1, -1); // Remove only the first `{` and the last `}`
        }
        return value; // Return the original value if conditions don't match
    }
    isStepReferencesExists(value) {
        const match = value.match(/\$steps\.[\w.-]+/);
        return match ? match[0] : null;
    }
    isMultiline(value) {
        return typeof value === "string" && value.includes("\n");
    }
    validateWorkflowOutputs(specification, invalidSteps) {
        var _a;
        if (!((_a = specification === null || specification === void 0 ? void 0 : specification.workflows) === null || _a === void 0 ? void 0 : _a.length)) {
            return;
        }
        const { workflows: [{ outputs, steps }], } = specification;
        if (!steps || !outputs) {
            return;
        }
        Object.entries(outputs).forEach(([key, value]) => {
            this.validateSingleWorkflowOutput(key, value, invalidSteps);
        });
    }
    /**
     * Validates a single workflow output entry
     * @param key The output key
     * @param value The output value/expression
     * @param invalidSteps Optional list of invalid step IDs to skip
     */
    validateSingleWorkflowOutput(key, value, invalidSteps) {
        const outputPath = `/workflows/0/outputs/${key}`;
        // Validate the expression syntax
        const expressionValidation = this.validateExpressionSyntax(value);
        if (!expressionValidation.isValid) {
            this.addErrorMessage(outputPath, ErrorConstants_1.ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace("${input}", value).replace("${object}", "workflow-output"), { invalidOutput: value });
            return;
        }
        const isJsonata = (0, ASWorkflowExpression_1.isJsonataExpression)(value);
        if (isJsonata) {
            const stepReferences = this.findStepReferencesInExpression(value);
            stepReferences.forEach((reference) => {
                const extractedData = __1.ASUtils.extractStepOutputReference(reference);
                this.validateStepOutputReference(reference, outputPath, key, extractedData, []);
            });
        }
        else {
            const extractedData = __1.ASUtils.extractStepOutputReference(value);
            // Handle step references (both simple and complex)
            if (extractedData) {
                if (!this.validateStepOutputReference(value, outputPath, key, extractedData, invalidSteps)) {
                    return; // Validation failed, error already added
                }
            }
        }
        // Create the workflow output if no errors
        this.createWorkflowOutput(key, value);
    }
    findStepReferencesInExpression(expression) {
        const regex = /\$steps\.[^.]+\.outputs\.[\w-]+/g;
        const matches = expression.match(regex) || [];
        return matches;
    }
    /**
     * Validates expression syntax and returns validation result
     * @param value The expression to validate
     * @returns Object with validation status and optional error message
     */
    validateExpressionSyntax(value) {
        if (!value) {
            return { isValid: true };
        }
        const exprResult = ASWorkflowExpression_1.ASWorkflowExpression.isArazzoExpression(value, enums_2.ASWorkflowContextType.PARAMETERS);
        if (typeof exprResult === "object" && exprResult.success === false) {
            return { isValid: false, error: exprResult.error || "" };
        }
        return { isValid: true };
    }
    /**
     * Validates step output references in workflow outputs
     * @param value The output value containing step reference
     * @param outputPath The JSON path for error reporting
     * @param key The output key
     * @param extractedData Parsed step reference data
     * @param invalidSteps Optional list of invalid step IDs
     * @returns true if validation passes, false otherwise
     */
    validateStepOutputReference(value, outputPath, key, extractedData, invalidSteps) {
        const { stepsPrefix, stepId } = extractedData;
        // Validate step prefix
        if (stepsPrefix !== "$steps") {
            this.addErrorMessage(outputPath, ErrorConstants_1.ERROR_MESSAGES.WF_OUTPUT_STEP_INVALID.replace("${value}", value), { invalidOutput: value });
            return false;
        }
        // Skip validation if step is in invalid steps list
        if (invalidSteps === null || invalidSteps === void 0 ? void 0 : invalidSteps.includes(stepId)) {
            return false;
        }
        // Skip if already marked as invalid
        if (this.invalidStepOutputs.includes(value)) {
            return false;
        }
        // Use validateStepReference for comprehensive validation
        const stepReferenceValidation = this.validateStepReference(value, outputPath, key, enums_2.ASValidationContextType.WORKFLOW_OUTPUT, enums_2.ASValidationContextType.WORKFLOW_OUTPUT_DISPLAY);
        return stepReferenceValidation.status;
    }
    /**
     * Creates a workflow output if no validation errors exist
     * @param key The output key
     * @param value The output value/expression
     */
    createWorkflowOutput(key, value) {
        if (this.errors.length === 0) {
            this.workflow.addOutput(key, value);
        }
    }
    checkPathAvailable(responses, path, notation, isArrayAccess) {
        var _a;
        for (const res of responses) {
            const resObject = res.getSchema();
            if (!(resObject === null || resObject === void 0 ? void 0 : resObject.content))
                continue;
            const schema = (_a = resObject.content["application/json"]) === null || _a === void 0 ? void 0 : _a.schema;
            if (!schema)
                continue;
            if (notation === "jsonPointer") {
                if (this.validateJsonPointerAgainstSchema(schema, path)) {
                    return true;
                }
                continue;
            }
            // notation is "dot"
            const effectiveSchema = isArrayAccess && schema.type === "array" ? schema.items : schema;
            if (this.isSchemaPathAvailable(effectiveSchema, path, notation)) {
                return true;
            }
        }
        return false;
    }
    validateJsonPointerAgainstSchema(schema, pointer) {
        // Split path by '/'
        const parts = pointer.split("/").filter(Boolean); // remove empty parts from leading slash
        let currentSchema = schema;
        for (const part of parts) {
            if (!currentSchema)
                return false;
            if (currentSchema.type === "object") {
                // Expect part to be a property name
                if (!currentSchema.properties ||
                    !Object.prototype.hasOwnProperty.call(currentSchema.properties, part)) {
                    return false; // property doesn't exist
                }
                currentSchema = currentSchema.properties[part];
            }
            else if (currentSchema.type === "array") {
                // Expect part to be an index number (JSON Pointer uses string index)
                if (!/^\d+$/.test(part)) {
                    return false; // array index must be a number string
                }
                currentSchema = currentSchema.items;
            }
            else {
                // current schema type is neither object nor array, cannot go deeper
                return false;
            }
        }
        return true; // all parts resolved successfully
    }
    validateWorkflowInputs(specification) {
        var _a;
        if (!((_a = specification === null || specification === void 0 ? void 0 : specification.workflows) === null || _a === void 0 ? void 0 : _a.length)) {
            return;
        }
        const { workflows: [{ inputs }], } = specification;
        if (inputs) {
            if (__1.ASUtils.isEmpty(inputs)) {
                return;
            }
            if ((inputs === null || inputs === void 0 ? void 0 : inputs.type) && inputs.type !== constants_1.JSON_SCHEMA_TYPE.OBJECT) {
                this.addErrorMessage("/workflows/0/inputs", ErrorConstants_1.ERROR_MESSAGES.INPUT_DECLARED_IN_OBJ, { invalidType: "inputs" });
            }
            else {
                if (inputs === null || inputs === void 0 ? void 0 : inputs.properties) {
                    const requiredFields = inputs === null || inputs === void 0 ? void 0 : inputs.required;
                    const propertyList = Object.keys(inputs.properties);
                    for (const property of propertyList) {
                        let propertyType = inputs === null || inputs === void 0 ? void 0 : inputs.properties[property]["type"];
                        const xMetaData = inputs === null || inputs === void 0 ? void 0 : inputs.properties[property]["x-metadata"];
                        const description = inputs === null || inputs === void 0 ? void 0 : inputs.properties[property]["description"];
                        const isInputArrayOrObject = propertyType === constants_1.JSON_SCHEMA_TYPE.OBJECT ||
                            propertyType === constants_1.JSON_SCHEMA_TYPE.ARRAY;
                        let schemaObj = {};
                        if (isInputArrayOrObject) {
                            schemaObj = inputs === null || inputs === void 0 ? void 0 : inputs.properties[property];
                        }
                        else if (propertyType === undefined) {
                            const obj = inputs === null || inputs === void 0 ? void 0 : inputs.properties[property];
                            if (obj.hasOwnProperty("oneOf") ||
                                obj.hasOwnProperty("allOf") ||
                                obj.hasOwnProperty("anyOf")) {
                                schemaObj = obj;
                                const type = __1.ASUtils.determineTypeForCombinator(obj);
                                propertyType = type;
                            }
                            else {
                                //commented this line because arazzo validation schema already validating this, we don't need custom validations
                                // this.addErrorMessage(
                                //   `/workflows/0/inputs/properties/${property}/type`,
                                //   ERROR_MESSAGES.MISSING_INPUT_TYPE.replace(
                                //     "${input}",
                                //     property
                                //   ),
                                //   { invalidInput: property }
                                // );
                                continue;
                            }
                        }
                        if (!Object.values(enums_1.ASWorkflowInputTypes).includes(propertyType)) {
                            continue;
                        }
                        else {
                            const workflowInput = this.workflow.addInputs(property, propertyType, xMetaData === null || xMetaData === void 0 ? void 0 : xMetaData.value, schemaObj);
                            workflowInput.setDescription(description);
                            if (requiredFields === null || requiredFields === void 0 ? void 0 : requiredFields.includes(property)) {
                                workflowInput.setRequired(true);
                            }
                        }
                    }
                }
            }
        }
    }
    isSchemaPathAvailable(schema, relativePath, notation) {
        if (!relativePath)
            return false;
        const pathParts = notation === "jsonPointer"
            ? relativePath.split("/").filter(Boolean)
            : relativePath.replace(/\[(\d+)\]/g, ".$1").split(".");
        let current = schema;
        for (const key of pathParts) {
            if (!current || typeof current !== "object")
                return false;
            // Handle allOf by merging schemas
            if (current.allOf) {
                let found = false;
                for (const subschema of current.allOf) {
                    const result = this.getSchemaFromPart(subschema, key);
                    if (result) {
                        current = result;
                        found = true;
                        break;
                    }
                }
                if (!found)
                    return false;
            }
            else {
                const result = this.getSchemaFromPart(current, key);
                if (!result)
                    return false;
                current = result;
            }
        }
        return true;
    }
    getSchemaFromPart(schema, key) {
        var _a;
        if (!schema || typeof schema !== "object")
            return undefined;
        if (schema.type === "object" && ((_a = schema.properties) === null || _a === void 0 ? void 0 : _a[key])) {
            return schema.properties[key];
        }
        if (schema.type === "array" && !isNaN(Number(key))) {
            return schema.items;
        }
        // DO NOT fallback to schema[key] — that causes incorrect matches
        return undefined;
    }
    checkCircularDependency(steps, currentStepId, target, path, type) {
        var _a, _b;
        const targetStep = steps === null || steps === void 0 ? void 0 : steps.find((step) => step.stepId === target);
        if (!target) {
            this.addErrorMessage(path, ErrorConstants_1.ERROR_MESSAGES.INVALID_STEP_ID.replace("${objectType}", type).replace("${target}", target), { invalidValue: target });
            return true;
        }
        const checkLoopbackOnSuccess = (_a = targetStep === null || targetStep === void 0 ? void 0 : targetStep.onSuccess) === null || _a === void 0 ? void 0 : _a.find((success) => (success === null || success === void 0 ? void 0 : success.type) === "goto" && (success === null || success === void 0 ? void 0 : success.stepId) === currentStepId);
        const checkLoopbackOnFailure = (_b = targetStep === null || targetStep === void 0 ? void 0 : targetStep.onFailure) === null || _b === void 0 ? void 0 : _b.find((failure) => (failure === null || failure === void 0 ? void 0 : failure.type) === "goto" && (failure === null || failure === void 0 ? void 0 : failure.stepId) === currentStepId);
        if (checkLoopbackOnSuccess || checkLoopbackOnFailure) {
            this.addErrorMessage(path, ErrorConstants_1.ERROR_MESSAGES.CIRCULAR_DEPENDENCY.replace("${objectType}", type)
                .replace("${stepId}", currentStepId)
                .replace("${stepId}", target));
            {
                circularDependency: currentStepId;
            }
            return true;
        }
        return false;
    }
    readSourceDescriptions(specification) {
        const { sourceDescriptions } = specification;
        if (!Array.isArray(sourceDescriptions)) {
            return;
        }
        for (const source of sourceDescriptions || []) {
            const { name, url, type } = source;
            if (name && url) {
                this.workflow.addSourceDescription(name, url, type);
            }
        }
    }
    isAuthorizationWorkflow(specification) {
        var _a;
        if (!((_a = specification === null || specification === void 0 ? void 0 : specification.workflows) === null || _a === void 0 ? void 0 : _a.length)) {
            return;
        }
        const { workflows: [{ "x-isAuthorizationFlow": isAuthorizationFlow }], } = specification;
        this.workflow.setIsAuthorizationWorkflow(isAuthorizationFlow !== null && isAuthorizationFlow !== void 0 ? isAuthorizationFlow : false);
    }
    readWorkflowInfoData(specification) {
        var _a;
        if (!((_a = specification === null || specification === void 0 ? void 0 : specification.workflows) === null || _a === void 0 ? void 0 : _a.length)) {
            return;
        }
        const { arazzo, workflows: [{ workflowId, description, version }], } = specification;
        if (!workflowId) {
            return;
        }
        if (arazzo || version) {
            this.workflow.setVersion(arazzo !== null && arazzo !== void 0 ? arazzo : version); // Use nullish coalescing (??)
        }
        if (description) {
            this.workflow.setDescription(description);
        }
        this.workflow.setName(workflowId);
    }
    readArazzoInfo(specification) {
        if (!(specification === null || specification === void 0 ? void 0 : specification.info)) {
            return;
        }
        const { info: { title, summary, description, version }, } = specification;
        const workflowInfo = new ASWorkflowInfo_1.ASWorkflowInfo();
        title && workflowInfo.setTitle(title);
        summary && workflowInfo.setSummary(summary);
        description && workflowInfo.setDescription(description);
        version && workflowInfo.setVersion(version);
        this.workflow.setWorkflowInfo(workflowInfo);
    }
    //from this function we are identifying errors with have missingProperty for given properties. then get the correct objects using path
    //then we can check if user doesn't provide operationId or operationPath, user must needs to provide x-baseUr, x-serviceName and x-endpoint
    checkErrorsHavingMissingPropertiesOf(propertiesToCheck, specification) {
        const groupedErrors = new Map(); // Store paths with their missing properties
        // Group errors by path and collect missing properties
        this.errors.forEach((error) => {
            var _a;
            if ((_a = error.params) === null || _a === void 0 ? void 0 : _a.missingProperty) {
                const { path, params: { missingProperty }, } = error;
                if (!groupedErrors.has(path)) {
                    groupedErrors.set(path, new Set()); // Store missing properties in a Set
                }
                groupedErrors.get(path).add(missingProperty);
            }
        });
        let validPaths = [];
        // Find paths where all required properties are missing
        groupedErrors.forEach((missingProperties, path) => {
            let allRequiredPropertiesPresent = true;
            // Check if all required properties exist in the Set
            propertiesToCheck.forEach((prop) => {
                if (!missingProperties.has(prop)) {
                    allRequiredPropertiesPresent = false;
                }
            });
            if (allRequiredPropertiesPresent) {
                validPaths.push(path);
            }
        });
        // If all valid paths are the same, return a single path array; otherwise, return all paths
        if (validPaths.length > 1 && new Set(validPaths).size === 1) {
            validPaths = [validPaths[0]]; // All paths are the same, return one
        }
        // Fetch the correct object(s) from `specification` using the valid path(s)
        return validPaths.map((path) => ({
            path,
            object: this.getObjectByPath(specification, path),
        }));
    }
    getObjectByPath(specification, path) {
        const keys = path.split("/").filter(Boolean); // Convert path string into array of keys
        return keys.reduce((obj, key) => (obj && obj[key] !== undefined ? obj[key] : null), specification);
    }
    removeErrorsHavingMissingProperties(propertiesToRemove) {
        const propertiesSet = new Set(propertiesToRemove); // O(1) lookup time
        return this.errors.filter((error) => {
            var _a;
            return !(((_a = error.params) === null || _a === void 0 ? void 0 : _a.missingProperty) &&
                propertiesSet.has(error.params.missingProperty));
        });
    }
    isJsonObject(content) {
        if (typeof content === "object" && content !== null) {
            // Already a JSON object
            return content;
        }
        if (typeof content === "string") {
            try {
                // Try JSON parsing
                return JSON.parse(content);
            }
            catch (jsonError) {
                try {
                    // Try YAML parsing
                    return yaml_1.default.parse(content);
                }
                catch (yamlError) {
                    this.addErrorMessage("", "Invalid data format", {
                        InvalidFormat: "Arazzo Specification",
                    });
                    return false;
                }
            }
        }
        // If it's neither an object nor a string, throw an error
        throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_FILE_CONTENT_TYPE);
    }
    hasMultipleWorkflows(specification) {
        if (specification.workflows && specification.workflows.length > 1) {
            this.addErrorMessage("", ErrorConstants_1.ERROR_MESSAGES.SUPPORT_ONLY_ONE_WORKFLOW, {
                MultipleWorkflows: specification.workflows
                    .map((obj) => obj.workflowId)
                    .join(","),
            });
            return true;
        }
        return false;
    }
    hasWorkflowRefInSteps(specification) {
        var _a;
        if (!((_a = specification === null || specification === void 0 ? void 0 : specification.workflows) === null || _a === void 0 ? void 0 : _a.length)) {
            return;
        }
        const { steps } = specification.workflows[0];
        if (!steps) {
            return;
        }
        if (!Array.isArray(steps)) {
            return;
        }
        let hasInvalidStep = false;
        const stepIds = [];
        steps.forEach((step, index) => {
            if ("workflowId" in step) {
                hasInvalidStep = true;
                stepIds.push(step.stepId);
                this.addErrorMessage(`/workflows/0/steps/${index}/workflowId`, ErrorConstants_1.ERROR_MESSAGES.MULTI_WORKFLOW_REF.replace("${stepId}", step.stepId || "unknown"), { invalidProperty: step.stepId });
            }
        });
        return { hasInvalidStep, stepIds };
    }
    addErrorMessage(path, message, params) {
        const normalizedMessage = (0, text_case_1.upperCaseFirst)(message).trim(); // Normalize message
        const normalizedPath = path.trim();
        const errObj = {
            path: normalizedPath,
            message: normalizedMessage,
            params,
        };
        const isDuplicate = this.errors.some((err) => err.path === normalizedPath && err.message === normalizedMessage);
        if (!isDuplicate) {
            this.errors.push(errObj);
        }
    }
    resolveSpecification(spec) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const resolvedJson = yield json_schema_ref_parser_1.default.dereference(spec, {
                    mutateInputSchema: false,
                });
                return resolvedJson;
            }
            catch (error) {
                console.error("Error resolving $refs:", error);
            }
        });
    }
    findInputsInString(input) {
        const regex = /\$inputs\.(\w+)/g; // Match $inputs. followed by word characters
        let match;
        const results = [];
        // Use a loop to find all matches
        while ((match = regex.exec(input)) !== null) {
            results.push(match[1]); // Extract the value after the dot
        }
        return results;
    }
    findTypeForStepParameters(parameterValue, workflow) {
        var _a, _b, _c;
        const input = this.findInputsInString(parameterValue);
        if (input.length > 0) {
            const inputType = (_a = workflow
                .getInputs()
                .find((inp) => inp.getName() === input[0])) === null || _a === void 0 ? void 0 : _a.getType();
            return inputType;
        }
        else if (this.isValidStepReference(parameterValue)) {
            const stepDetails = this.extractStepDetails(parameterValue);
            if (stepDetails) {
                const workflowStep = workflow.getWorkflowStepById(stepDetails === null || stepDetails === void 0 ? void 0 : stepDetails.stepName);
                if (workflowStep) {
                    const stepOutput = (_c = (_b = workflowStep === null || workflowStep === void 0 ? void 0 : workflowStep.getOutput()) === null || _b === void 0 ? void 0 : _b.getParameters()) === null || _c === void 0 ? void 0 : _c.find((outputPara) => outputPara.getName() === stepDetails.outputValue);
                    if (stepOutput) {
                        return stepOutput.getType() ? stepOutput.getType() : "string";
                    }
                }
            }
        }
        else {
            return "string";
        }
    }
    isValidStepReference(parameter) {
        const pattern = /^\$steps\.[a-zA-Z0-9_-]+\.outputs\.[a-zA-Z0-9_-]+(?:(?:\[[0-9]+\])?(?:\.[a-zA-Z0-9_-]+(?:\[[0-9]+\])?)*)?(?:#\/[^\s]*)?$/;
        return pattern.test(parameter);
    }
    extractStepDetails(parameter) {
        const pattern = /^\$steps\.([a-zA-Z0-9_]+)\.outputs\.([a-zA-Z0-9_]+)$/;
        const match = parameter.match(pattern);
        if (match) {
            return { stepName: match[1], outputValue: match[2] };
        }
        return null; // Return null if input format is invalid
    }
    identifySuccessSchema(apiResponses) {
        const successCodes = Object.keys(apiResponses).filter((code) => /^[23]\d\d$/.test(code));
        if (successCodes.length === 0)
            return null; // No success or redirection responses
        // Pick the first available success/redirect response (modify logic if merging required)
        return apiResponses[successCodes[0]];
    }
    findTypeFromJsonSchema(schema, section, key) {
        var _a, _b, _c, _d;
        if (section === "header" && schema.headers) {
            const headerSchema = (_a = schema.headers[key]) === null || _a === void 0 ? void 0 : _a.schema;
            if (headerSchema)
                return headerSchema.type;
        }
        if (section === "body" && schema.content) {
            for (const contentType in schema.content) {
                const contentSchema = (_b = schema.content[contentType]) === null || _b === void 0 ? void 0 : _b.schema;
                if (!contentSchema)
                    continue;
                // Support dot-path keys
                const path = key.split(".");
                let current = contentSchema;
                for (const part of path) {
                    if ((current === null || current === void 0 ? void 0 : current.type) === "object" && ((_c = current === null || current === void 0 ? void 0 : current.properties) === null || _c === void 0 ? void 0 : _c[part])) {
                        current = current.properties[part];
                    }
                    else {
                        return null;
                    }
                }
                return (_d = current === null || current === void 0 ? void 0 : current.type) !== null && _d !== void 0 ? _d : null;
            }
        }
        if (schema.parameters) {
            const param = schema.parameters.find((p) => p.in === section && p.name === key);
            if (param)
                return param.schema.type;
        }
        return null;
    }
    splitOutputInfo(input) {
        // Regex to split the input into three parts
        const regex = /^([^.#]*)\.([^.#]*)\.?(.*)$/;
        const match = input.match(regex);
        if (!match) {
            return null; // Return null if input doesn't match the expected pattern
        }
        // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
        const [_, part1, part2Raw, remainingRaw] = match;
        // Extract array index (e.g., [0]) from part2 if present
        const arrayIndexMatch = part2Raw.match(/^(.*?)(\[\d+\])$/);
        let part2 = part2Raw;
        let remaining = remainingRaw;
        let isArrayElementIndexFound = false;
        if (arrayIndexMatch) {
            part2 = arrayIndexMatch[1]; // the part without array index
            const arrayIndex = arrayIndexMatch[2]; // the [0] part
            remaining = arrayIndex + (remainingRaw ? "." + remainingRaw : "");
            isArrayElementIndexFound = true;
        }
        // Handle the remaining part
        // - Remove the leading '#' if it exists
        // - Replace '/' with '.'
        // - Ensure no leading '.' in the transformed string
        // let transformedRemaining = remaining.replace(/^#/, "").replace(/\//g, ".");
        // if (transformedRemaining.startsWith(".")) {
        //   transformedRemaining = transformedRemaining.slice(1);
        // }
        // Determine the type based on the presence of `#` or `/` in the original remaining part
        const type = remaining.includes("#") || remaining.includes("/")
            ? "jsonPointer"
            : "dotNotation";
        return {
            type,
            values: [part1, part2, remaining],
            arrayIndexElementFound: isArrayElementIndexFound,
        };
    }
    extractPartsRequestParts(input) {
        if (typeof input !== "string") {
            return []; // Ensure input is a string
        }
        // Remove wrapping { } if present
        const cleanedInput = input.replace(/^\{\$|\}$/g, "").trim(); // Removes '{$' at start and '}' at end if they exist
        // Check if the cleaned input starts with "$"
        if (!cleanedInput.startsWith("$")) {
            return []; // Return empty array if format is incorrect
        }
        // Remove the leading "$" and split by "."
        return cleanedInput.slice(1).split(".");
    }
    identifyType(value) {
        const type = typeof value;
        if (Array.isArray(value)) {
            return "array";
        }
        if (type === "object" && value !== null) {
            return "object";
        }
        // Ignore bigint by returning 'number' instead (if you prefer)
        if (type === "bigint") {
            return "number"; // Adjust this as needed
        }
        return type; // cast to your defined types
    }
    resolveOperationPath(operationPath, sourceDescriptions) {
        var _a, _b, _c, _d, _e, _f;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const [sourceKeyExpression, jsonPointer] = operationPath.split("#");
                const sourceKeyMatch = sourceKeyExpression.match(/\{\$sourceDescriptions\.([^.]+)\.url\}/);
                if (!sourceKeyMatch) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_OPERATION_PATH.replace("${operationPathValue}", operationPath));
                }
                const sourceKey = sourceKeyMatch[1];
                const source = sourceDescriptions.getItemByName(sourceKey);
                if (!source) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.SRC_DESC_NOT_FOUND.replace("${sourceKey}", sourceKeyMatch[1]));
                }
                // Parse the OpenAPI document, and explicitly cast the type to ApiSpec
                const api = yield this.resolveSwaggerFile(source.getUrl(), source.getName());
                const components = api.components || null;
                const operationData = jsonPointer
                    .slice(1) // Remove the leading `#`
                    .split("/") // Split into path segments
                    .map((segment) => segment.replace(/~1/g, "/").replace(/~0/g, "~")) // Decode JSON Pointer
                    .reduce((obj, key) => obj[key], api); // Traverse the OpenAPI document
                if (!operationData) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_OPERATION_PATH_ENDPOINT.replace("${operationPathValue}", jsonPointer));
                }
                const baseUrl = yield this.extractBaseUrlSwagger(undefined, undefined, source.getName(), api);
                const endpoint = Object.keys(api.paths).find((path) => api.paths[path] === operationData);
                const method = Object.keys(operationData)[0];
                const requestBody = ((_a = operationData[method]) === null || _a === void 0 ? void 0 : _a.requestBody) || null;
                const serviceName = (_b = api === null || api === void 0 ? void 0 : api.info) === null || _b === void 0 ? void 0 : _b.title;
                const operationDetails = {
                    baseUrl,
                    method,
                    endpoint,
                    summary: ((_c = operationData[method]) === null || _c === void 0 ? void 0 : _c.summary) || "",
                    description: ((_d = operationData[method]) === null || _d === void 0 ? void 0 : _d.description) || "",
                    parameters: ((_e = operationData[method]) === null || _e === void 0 ? void 0 : _e.parameters) || [],
                    responses: ((_f = operationData[method]) === null || _f === void 0 ? void 0 : _f.responses) || {},
                    requestBody: requestBody,
                    components,
                    serviceName,
                };
                return operationDetails;
            }
            catch (err) {
                throw err;
            }
        });
    }
    resolveSwaggerFile(spec, source) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const parser = new swagger_parser_1.default();
                const api = yield parser.dereference(spec);
                return api;
            }
            catch (err) {
                throw new Error(`Error: Unable to read the Swagger file from the given URL. Please check the provided source description: ${source}`);
            }
        });
    }
    extractBaseUrlSwagger(swaggerUrl, targetDescription = "", source, swaggerDoc) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Parse the OpenAPI document
                const api = yield this.resolveSwaggerFile(swaggerDoc ? swaggerDoc : swaggerUrl, source);
                // Check if `servers` section exists
                if (api.servers && api.servers.length > 0) {
                    // Find the target server by description (optional)
                    const targetServer = api.servers.find((server) => server.description === targetDescription) || api.servers[0];
                    // Extract the URL and variables
                    let url = targetServer.url;
                    const variables = targetServer.variables || {}; // Ensure variables is typed correctly
                    // Resolve variables (if any)
                    for (const [key, value] of Object.entries(variables)) {
                        const variableValue = value.default || ""; // Use the default value
                        url = url.replace(`{${key}}`, variableValue);
                    }
                    // Return the resolved URL
                    return url;
                }
                // Fallback to localhost if no servers are defined
                return "http://localhost";
            }
            catch (error) {
                throw new Error(`Error parsing OpenAPI document: ${error}`);
            }
        });
    }
    getEndpointLastPart(endpoint) {
        // Trim any leading or trailing slashes, split by '/', and return the last part
        const parts = endpoint.replace(/^\/+|\/+$/g, "").split("/");
        return parts[parts.length - 1];
    }
    resolveOperationId(swaggerUrl, operationId, sourceName) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Parse the OpenAPI document, and explicitly cast the type to ApiSpec
                const api = (yield this.resolveSwaggerFile(swaggerUrl, sourceName));
                const components = api.components || null;
                const baseUrl = yield this.extractBaseUrlSwagger(undefined, undefined, sourceName, api);
                if (__1.ASUtils.isEmpty(api)) {
                    throw new Error(`Invalid URL in source description '${sourceName}' Unable to read the OpenAPI document at the specified path.`);
                }
                const serviceName = (_a = api === null || api === void 0 ? void 0 : api.info) === null || _a === void 0 ? void 0 : _a.title;
                // Iterate through paths and operations to find the one with the given operationId
                for (const [path, methods] of Object.entries(api.paths)) {
                    for (const [method, operation] of Object.entries(methods)) {
                        // Explicitly type the operation to ensure proper TypeScript inference
                        const op = operation; // Type assertion to Operation
                        if (op.operationId === operationId) {
                            // Extract the operation details
                            const operationDetails = {
                                baseUrl,
                                method,
                                endpoint: path,
                                summary: op.summary || "",
                                description: op.description || "",
                                parameters: op.parameters || [],
                                responses: op.responses || {},
                                requestBody: op.requestBody || null,
                                components,
                                serviceName,
                            };
                            // Return the operation details
                            return operationDetails;
                        }
                    }
                }
                // If operationId not found, throw an error
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.WF_OPERATION_ID_NT_FND.replace("{operationId}", operationId).replace("${sourceDescriptionName}", sourceName));
            }
            catch (error) {
                throw error; // Re-throw the error so that the caller can handle it
            }
        });
    }
    resolveFullSchema(schema, rootObj) {
        // Recursive function to resolve references in the schema
        const resolve = (obj) => {
            if (!obj || typeof obj !== "object")
                return obj; // Return non-objects as is
            if (obj.$ref) {
                // Resolve the reference
                const refPath = obj.$ref.replace(/^#\/components\//, "").split("/");
                let resolved = rootObj; // Allow indexing using `any`
                for (const part of refPath) {
                    if (resolved && typeof resolved === "object" && part in resolved) {
                        resolved = resolved[part];
                    }
                    else {
                        throw new Error(`Invalid $ref path: ${obj.$ref}`);
                    }
                }
                // Resolve recursively in case the resolved object also contains $ref
                return resolve(resolved);
            }
            // Handle objects and arrays recursively
            if (Array.isArray(obj)) {
                return obj.map((item) => resolve(item));
            }
            else {
                return Object.keys(obj).reduce((acc, key) => {
                    acc[key] = resolve(obj[key]);
                    return acc;
                }, {});
            }
        };
        // Start resolving from the root schema
        return resolve(schema);
    }
    //above three functions for arazzo editor to import user created workflow blob file
    importPublicWorkflow(file) {
        return __awaiter(this, void 0, void 0, function* () {
            const client = yield __1.AppStudioSDK.getApiClient();
            const formData = new FormData();
            formData.append("file", file);
            const { data } = yield client.callApi("POST", `/workflows/public/import`, formData);
            return data;
        });
    }
    generateSequenceDiagramTask(file) {
        return __awaiter(this, void 0, void 0, function* () {
            const client = yield __1.AppStudioSDK.getApiClient();
            const formData = new FormData();
            formData.append("file", file);
            const { data } = yield client.callApi("POST", `/workflows/sequence-diagram-tasks`, formData);
            return data;
        });
    }
    getStatusSequenceDiagramTask(taskId) {
        return __awaiter(this, void 0, void 0, function* () {
            const client = yield __1.AppStudioSDK.getApiClient();
            const { data } = yield client.callApi("GET", `/workflows/sequence-diagram-tasks/${taskId}`);
            return data;
        });
    }
    getPublicWorkflowById(publicWorkflowId) {
        return __awaiter(this, void 0, void 0, function* () {
            const client = yield __1.AppStudioSDK.getApiClient();
            const { data } = yield client.callApi("GET", `/workflows/public/${publicWorkflowId}`);
            return data;
        });
    }
    removePublicWorkflowById(publicWorkflowId) {
        return __awaiter(this, void 0, void 0, function* () {
            const client = yield __1.AppStudioSDK.getApiClient();
            const { data } = yield client.callApi("DELETE", `/workflows/public/${publicWorkflowId}`);
            return data;
        });
    }
}
exports.ASArazzoWorkflowFactory = ASArazzoWorkflowFactory;
