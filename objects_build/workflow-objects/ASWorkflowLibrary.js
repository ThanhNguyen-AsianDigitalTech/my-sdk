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
var __asyncValues = (this && this.__asyncValues) || function (o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i);
    function verb(n) { i[n] = o[n] && function (v) { return new Promise(function (resolve, reject) { v = o[n](v), settle(resolve, reject, v.done, v.value); }); }; }
    function settle(resolve, reject, d, v) { Promise.resolve(v).then(function(v) { resolve({ value: v, done: d }); }, reject); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASWorkflowLibrary = void 0;
const ASLibrary_1 = require("../ASLibrary");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const enums_1 = require("../main/enums");
const ASOutput_1 = require("./ASOutput");
const ASWorkflow_1 = require("./ASWorkflow");
const ASUserInput_1 = require("./ASUserInput");
const ASWorkflowInfo_1 = require("./ASWorkflowInfo");
const ASUtils_1 = require("../main/ASUtils");
class ASWorkflowLibrary extends ASLibrary_1.ASLibrary {
    constructor(libraryName) {
        super();
        this.pageNumber = 0;
        this.summaryPageNumber = 0;
        this.incrementPageNumber = () => {
            this.pageNumber++;
            return this.pageNumber;
        };
        this.getPageSize = () => {
            return this.pageSize;
        };
        this.getTotalRecords = () => {
            return this.totalRecords;
        };
        this.getPageNumber = () => {
            return this.pageNumber;
        };
        this.incrementSummaryPageNumber = () => {
            this.summaryPageNumber++;
            return this.summaryPageNumber;
        };
        this.getSummaryPageNumber = () => {
            return this.summaryPageNumber;
        };
        this.isAllRecordsFetched = () => {
            if (this.totalRecords === 0) {
                return true;
            }
            if (!this.pageNumber || !this.pageSize || !this.totalRecords) {
                return false;
            }
            return this.pageNumber * this.pageSize >= this.totalRecords;
        };
        this.isAllSummaryRecordsFetched = () => {
            if (this.totalRecords === 0) {
                return true;
            }
            if (!this.summaryPageNumber || !this.pageSize || !this.totalRecords) {
                return false;
            }
            return this.summaryPageNumber * this.pageSize >= this.totalRecords;
        };
        this.addWorkflow = (name, description) => {
            const workflow = new ASWorkflow_1.ASWorkflow();
            workflow.setName(name);
            workflow.setDescription(description);
            this.addItem(workflow);
            return workflow;
        };
        this.getWorkflowServices = () => {
            const services = [];
            for (const workflow of this.getItems()) {
                const steps = workflow.getWorkflowSteps();
                for (const step of steps) {
                    const serviceName = step.getApi().getParent().getName();
                    if (!services.includes(serviceName)) {
                        services.push(serviceName);
                    }
                }
            }
            return services;
        };
        this.getWorkflowServicesByName = (workflowName) => {
            try {
                const services = [];
                const workflow = this.getItemByName(workflowName);
                if (workflow) {
                    for (const step of workflow.getWorkflowSteps()) {
                        const serviceName = step.getApi().getParent().getName();
                        if (!services.includes(serviceName)) {
                            services.push(serviceName);
                        }
                    }
                }
                else {
                    throw new Error(`${workflowName} :  ${ErrorConstants_1.ERROR_MESSAGES.WRKFL_NT_FND}`);
                }
                return services;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.GET_WRKFL_SRVCS_BY_NME_ERR);
            }
        };
        this.fetchWorkflowList = (paginationOptions) => __awaiter(this, void 0, void 0, function* () {
            var _a, e_1, _b, _c;
            var _d, _e;
            try {
                this.clear();
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/workflows`, undefined, Object.assign({ workflowLibraryId: (_d = this.getId()) !== null && _d !== void 0 ? _d : null, pageNumber: paginationOptions.pageNumber, pageSize: paginationOptions.pageSize, sort: ASUtils_1.ASUtils.generateSortString(paginationOptions) }, (paginationOptions.search || {})));
                const wfList = data === null || data === void 0 ? void 0 : data.data;
                const workflowList = [];
                try {
                    for (var _f = true, wfList_1 = __asyncValues(wfList), wfList_1_1; wfList_1_1 = yield wfList_1.next(), _a = wfList_1_1.done, !_a;) {
                        _c = wfList_1_1.value;
                        _f = false;
                        try {
                            const workflow = _c;
                            const workflowInstance = new ASWorkflow_1.ASWorkflow();
                            workflowInstance.setId(workflow === null || workflow === void 0 ? void 0 : workflow.id);
                            workflowInstance.setName(workflow === null || workflow === void 0 ? void 0 : workflow.name);
                            workflowInstance.setDescription(workflow === null || workflow === void 0 ? void 0 : workflow.description);
                            workflowInstance.setIsAuthorizationWorkflow(workflow === null || workflow === void 0 ? void 0 : workflow.isAuthorizationFlow);
                            workflowInstance.setLastUpdatedTime(workflow === null || workflow === void 0 ? void 0 : workflow.updatedAt);
                            workflowInstance.setLastSavedTime(workflow === null || workflow === void 0 ? void 0 : workflow.createdAt);
                            const { info } = workflow;
                            if (info) {
                                const workflowInfo = new ASWorkflowInfo_1.ASWorkflowInfo();
                                workflowInfo.setTitle(info === null || info === void 0 ? void 0 : info.title);
                                workflowInfo.setSummary(info === null || info === void 0 ? void 0 : info.summary);
                                workflowInfo.setDescription(info === null || info === void 0 ? void 0 : info.description);
                                workflowInfo.setVersion(info === null || info === void 0 ? void 0 : info.version);
                                workflowInstance.setWorkflowInfo(workflowInfo);
                            }
                            if ((workflow === null || workflow === void 0 ? void 0 : workflow.workflowLibrary) &&
                                ((_e = workflow === null || workflow === void 0 ? void 0 : workflow.workflowLibrary) === null || _e === void 0 ? void 0 : _e.length) > 0) {
                                const libInfo = workflow === null || workflow === void 0 ? void 0 : workflow.workflowLibrary[0];
                                if (libInfo.id && libInfo.title) {
                                    workflowInstance.setWorkflowLibraryInfo(libInfo.id, libInfo.title);
                                }
                            }
                            workflowList.push(workflowInstance);
                        }
                        finally {
                            _f = true;
                        }
                    }
                }
                catch (e_1_1) { e_1 = { error: e_1_1 }; }
                finally {
                    try {
                        if (!_f && !_a && (_b = wfList_1.return)) yield _b.call(wfList_1);
                    }
                    finally { if (e_1) throw e_1.error; }
                }
                const pagingInfo = data === null || data === void 0 ? void 0 : data.paging;
                this.pageSize = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.pageSize;
                this.pageNumber = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.pageNumber;
                this.totalRecords = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.totalRecords;
                this.setItem(workflowList);
            }
            catch (error) {
                throw (0, ErrorHandler_1.throwError)(error, ErrorConstants_1.Error_Name.FTCH_WRKFL_LST_ERR);
            }
        });
        this.fetchNextWorkflows = (pageSize = 2, summary = false, sort) => __awaiter(this, void 0, void 0, function* () {
            var _g, _h;
            try {
                const appId = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getId();
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/apps/${appId}/workflows?pageSize=${pageSize}&pageNumber=${summary
                    ? this.incrementSummaryPageNumber()
                    : this.incrementPageNumber()}&sort=${sort}&isPreview=${summary}`);
                const workflowIdData = (data === null || data === void 0 ? void 0 : data.data) || [];
                this.pageSize = (_g = data === null || data === void 0 ? void 0 : data.paging) === null || _g === void 0 ? void 0 : _g.pageSize;
                this.totalRecords = (_h = data === null || data === void 0 ? void 0 : data.paging) === null || _h === void 0 ? void 0 : _h.totalRecords;
                if (summary) {
                    return this.initializeSummaryWorkflows(workflowIdData);
                }
                return this.fetchWorkflowByIds(workflowIdData);
            }
            catch (e) {
                throw (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.FTCH_WRKFL_ERR);
            }
        });
        this.initializeSummaryWorkflows = (workflows) => {
            const workflowSummaryArr = [];
            for (const wf of workflows) {
                const isWorkflowExist = this.isItemExist(wf === null || wf === void 0 ? void 0 : wf.id);
                const workflow = isWorkflowExist
                    ? this.getItemById(wf === null || wf === void 0 ? void 0 : wf.id)
                    : new ASWorkflow_1.ASWorkflow();
                workflow.setId(wf === null || wf === void 0 ? void 0 : wf.id);
                workflow.setName(wf === null || wf === void 0 ? void 0 : wf.name);
                workflow.setDescription(wf === null || wf === void 0 ? void 0 : wf.description);
                workflow.setLastSavedTime(wf === null || wf === void 0 ? void 0 : wf.createdAt);
                const userInputsArr = [];
                for (const input of wf === null || wf === void 0 ? void 0 : wf.userInputs) {
                    const userInput = new ASUserInput_1.ASUserInput();
                    userInput.setId(input.id);
                    userInput.setName(input === null || input === void 0 ? void 0 : input.name);
                    userInput.setType(input === null || input === void 0 ? void 0 : input.type);
                    userInput.setXSchema(input === null || input === void 0 ? void 0 : input.xSchema);
                    userInput.setValue(input === null || input === void 0 ? void 0 : input.value);
                    userInputsArr.push(userInput);
                }
                workflow.setInputs(userInputsArr);
                for (const step of wf === null || wf === void 0 ? void 0 : wf.steps) {
                    const workflowStep = workflow.addWorkflowStep(step === null || step === void 0 ? void 0 : step.stepId);
                    workflowStep.setDescription(step === null || step === void 0 ? void 0 : step.description);
                    workflowStep.setDependsOn(step === null || step === void 0 ? void 0 : step.dependsOn);
                    const output = step === null || step === void 0 ? void 0 : step.output;
                    const outputInstance = new ASOutput_1.ASOutput();
                    // outputInstance.setSchema(output?.schema);
                    for (const outputPara of output === null || output === void 0 ? void 0 : output.parameters) {
                        outputInstance.addOutputParameter(outputPara === null || outputPara === void 0 ? void 0 : outputPara.name, outputPara === null || outputPara === void 0 ? void 0 : outputPara.in, outputPara === null || outputPara === void 0 ? void 0 : outputPara.value
                        // outputPara?.required
                        );
                    }
                    workflowStep.setOutput(outputInstance);
                }
                workflow.setState(enums_1.ASStateTypes.PARTIALLY_LOADED);
                this.addItem(workflow);
                workflowSummaryArr.push(workflow);
            }
            return workflowSummaryArr;
        };
        this.fetchWorkflowByIds = (workflowIdData) => __awaiter(this, void 0, void 0, function* () {
            const workflowArr = [];
            for (const wfId of workflowIdData) {
                const isWorkflowExist = this.isItemExist(wfId.id);
                if (isWorkflowExist) {
                    const workflow = this.getItemById(wfId.id);
                    yield (workflow === null || workflow === void 0 ? void 0 : workflow.fetchWorkflow());
                    workflow === null || workflow === void 0 ? void 0 : workflow.setState(enums_1.ASStateTypes.LOADED);
                }
                else {
                    const workflow = new ASWorkflow_1.ASWorkflow();
                    yield workflow.fetchWorkflow(wfId.id);
                    workflow.setState(enums_1.ASStateTypes.LOADED);
                    this.addItem(workflow);
                }
            }
            return workflowArr;
        });
        this.getPayload = () => {
            const payload = {
                id: this.getId(),
                title: this.getName(),
                summary: this.getVersion(),
                version: this.getSummary(),
            };
            return payload;
        };
        if (libraryName) {
            this.setName(libraryName);
        }
    }
    save() {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                // If no ID is set, check if library exists by name first
                if (!this.getId() && this.getName()) {
                    const existingLibraryId = yield this.findExistingWorkflowLibrary(this.getName());
                    if (existingLibraryId) {
                        this.setId(existingLibraryId);
                    }
                }
                if (!this.getId()) {
                    const { data } = yield client.callApi("POST", `/workflow-libraries`, this.getPayload());
                    this.setId(data === null || data === void 0 ? void 0 : data.id);
                }
                const workflowList = Array.from(this);
                for (let i = workflowList.length - 1; i >= 0; i--) {
                    const workflow = workflowList[i];
                    if (!workflow.getId()) {
                        // eslint-disable-next-line @typescript-eslint/no-var-requires
                        const safeStringify = require("json-stringify-safe");
                        const payload = {
                            data: Object.assign({}, workflow.getPayload()),
                            workflowLibraryId: this.getId(),
                        };
                        const safePayload = yield safeStringify(payload);
                        const { data } = yield client.callApi("POST", `/workflows/import`, JSON.parse(safePayload));
                        workflow.setWorkflowLibraryInfo(this.getId(), this.getName());
                        workflow.setId((_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a.id);
                    }
                }
            }
            catch (err) {
                throw err;
            }
        });
    }
    findExistingWorkflowLibrary(libraryName) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/workflow-libraries`, undefined, { name: libraryName });
                const existingLibrary = (_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a[0];
                return (existingLibrary === null || existingLibrary === void 0 ? void 0 : existingLibrary.id) || null; // Return null instead of empty string
            }
            catch (error) {
                // Log the error but don't throw - allow creation of new library
                console.warn(`Failed to search for existing library "${libraryName}":`, error);
                return null;
            }
        });
    }
    rollbackFailedWorkflows() {
        const validWorkflows = this.getItems().filter((workflow) => workflow.getId());
        this.setItem(validWorkflows);
    }
}
exports.ASWorkflowLibrary = ASWorkflowLibrary;
