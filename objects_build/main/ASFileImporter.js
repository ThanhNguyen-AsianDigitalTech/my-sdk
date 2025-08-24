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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASFileImporter = void 0;
const ASFile_1 = require("../ASFile");
const ASUtils_1 = require("./ASUtils");
const axios_1 = __importDefault(require("axios"));
const fs_1 = __importDefault(require("fs"));
const yaml_1 = __importDefault(require("yaml"));
const enums_1 = require("./enums");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const ASArazzoWorkflowFactory_1 = require("../workflow-objects/ASArazzoWorkflowFactory");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
class ASFileImporter {
    importRemoteFileFromURL(fileUrl) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const asFile = new ASFile_1.ASFile();
                const response = yield axios_1.default.get(fileUrl);
                if (response.headers["content-type"].includes("application/json")) {
                    asFile.setContentType("json");
                    asFile.setExtention(".json");
                    asFile.setMimeType("application/json");
                    asFile.setFileContent(response.data);
                }
                else if (response.headers["content-type"].includes("application/yaml") ||
                    response.headers["content-type"].includes("application/x-yaml") ||
                    response.headers["content-type"].includes("text/yaml")) {
                    asFile.setContentType("yaml");
                    asFile.setExtention(".yaml");
                    asFile.setMimeType("text/yaml");
                    asFile.setFileContent(yaml_1.default.parse(response.data));
                }
                else {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.UNSUPPORTED_FILE_FORMAT);
                }
                return asFile;
            }
            catch (error) {
                throw error;
            }
        });
    }
    importLocalFile(filePath) {
        return __awaiter(this, void 0, void 0, function* () {
            const file = new ASFile_1.ASFile();
            const clientEnvironment = ASUtils_1.ASUtils.getClientEnvironment();
            if (clientEnvironment === enums_1.ASClientEnvironmentEnum.NODE_JS) {
                try {
                    const fileContent = yield fs_1.default.promises.readFile(filePath, "utf-8");
                    this.processFileContent(file, fileContent);
                }
                catch (error) {
                    throw error;
                }
            }
            return file;
        });
    }
    importFile(file) {
        return __awaiter(this, void 0, void 0, function* () {
            if (typeof file === "string") {
                if (/^https?:\/\//i.test(file)) {
                    return yield this.importRemoteFileFromURL(file);
                }
                else {
                    return yield this.importLocalFile(file);
                }
            }
            else {
                return yield this.importBufferFile(file);
            }
        });
    }
    isJsonContent(content) {
        try {
            JSON.parse(content);
            return true;
        }
        catch (_a) {
            return false;
        }
    }
    importBufferFile(file) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const fileInstance = new ASFile_1.ASFile();
                const fileContent = yield this.readFileAsText(file);
                this.processFileContent(fileInstance, fileContent);
                return fileInstance;
            }
            catch (error) {
                throw error;
            }
        });
    }
    isYamlContent(content) {
        try {
            yaml_1.default.parse(content);
            return true;
        }
        catch (e) {
            return false;
        }
    }
    processFileContent(file, content) {
        if (this.isJsonContent(content)) {
            file.setContentType("json");
            file.setExtention(".json");
            file.setMimeType("application/json");
            file.setFileContent(content);
        }
        else if (this.isYamlContent(content)) {
            file.setContentType("yaml");
            file.setExtention(".yaml");
            file.setMimeType("text/yaml");
            file.setFileContent(yaml_1.default.parse(content));
        }
        else {
            throw new Error(ErrorConstants_1.ERROR_MESSAGES.UNSUPPORTED_FILE_FORMAT);
        }
    }
    readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target) {
                    const content = event.target.result;
                    const textDecoder = new TextDecoder();
                    resolve(textDecoder.decode(content));
                }
                else {
                    reject(new Error("Failed to read file."));
                }
            };
            reader.onerror = () => reject(new Error("Error reading file."));
            reader.readAsArrayBuffer(file);
        });
    }
    /**
     * Import workflow file and process it through ASArazzoWorkflowFactory
     * Returns a ASWorkflowLibrary containing the processed workflows
     */
    importWorkflowFile(file, workflowLibrary) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Import the file content
                const fileData = yield this.importFile(file);
                // Determine content type
                const contentType = fileData.contentType === "json" ? "JSON" : "YAML";
                // Process through ASArazzoWorkflowFactory
                const factory = new ASArazzoWorkflowFactory_1.ASArazzoWorkflowFactory();
                const validationResult = yield factory.processWorkflow(fileData.fileContent, contentType, workflowLibrary);
                if (validationResult.errors.length > 0) {
                    if (workflowLibrary) {
                        workflowLibrary.rollbackFailedWorkflows();
                    }
                }
                if (validationResult.errors.length === 0) {
                    yield ((_a = validationResult.workflowLibrary) === null || _a === void 0 ? void 0 : _a.save());
                }
                if (validationResult.importedWorkflows.length === 1 &&
                    file instanceof File) {
                    yield this.uploadOriginalFilesForWorkflows(file, validationResult.importedWorkflows, validationResult.workflowLibrary);
                }
                return validationResult;
            }
            catch (err) {
                if (workflowLibrary) {
                    workflowLibrary === null || workflowLibrary === void 0 ? void 0 : workflowLibrary.rollbackFailedWorkflows();
                }
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.IMPRT_WRKFL_ERR);
            }
        });
    }
    uploadOriginalFilesForWorkflows(file, importedWorkflows, workflowLibrary) {
        return __awaiter(this, void 0, void 0, function* () {
            for (const importedWorkflow of importedWorkflows) {
                const workflow = Array.from(workflowLibrary).find((wf) => wf.getName() === importedWorkflow.id &&
                    wf.getWorkflowInfo().getVersion() === importedWorkflow.version);
                if (workflow) {
                    const formData = new FormData();
                    formData.set("file", file);
                    const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                    yield client.callApi("PUT", `/workflows/${workflow.getId()}/arazzo-version`, formData);
                }
            }
        });
    }
}
exports.ASFileImporter = ASFileImporter;
