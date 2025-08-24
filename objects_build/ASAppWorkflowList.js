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
exports.ASAppWorkflowList = void 0;
const _1 = require(".");
const ASAppWorkflow_1 = require("./ASAppWorkflow");
const ASObjectList_1 = require("./ASObjectList");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ASDependencyGraph_1 = require("./dependency-graph/ASDependencyGraph");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
const enums_1 = require("./main/enums");
class ASAppWorkflowList extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.pageNumber = 0;
        this.summaryPageNumber = 0;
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
        this.getPageSize = () => {
            return this.pageSize;
        };
        this.getTotalRecords = () => {
            return this.totalRecords;
        };
        this.getPageNumber = () => {
            return this.pageNumber;
        };
        this.incrementPageNumber = () => {
            this.pageNumber++;
            return this.pageNumber;
        };
        this.incrementSummaryPageNumber = () => {
            this.summaryPageNumber++;
            return this.summaryPageNumber;
        };
        this.getSummaryPageNumber = () => {
            return this.summaryPageNumber;
        };
        this.fetchNextAppWorkflows = (summary = false, pageSize = 5) => __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const appId = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getId();
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/apps/${appId}/workflow-mappings?pageSize=${pageSize}&pageNumber=${summary
                    ? this.incrementSummaryPageNumber()
                    : this.incrementPageNumber()}`);
                const appWorkflowData = data === null || data === void 0 ? void 0 : data.data;
                for (const workflowMap of appWorkflowData) {
                    AppStudioSDK_1.AppStudioSDK.setAppState(enums_1.ASStateTypes.INITIALIZED);
                    const { appWorkflowId, name, events } = workflowMap;
                    const isAppWorkflowExist = this.isItemExist(appWorkflowId);
                    //create ASAppWorkflow instance
                    const appWorkflowInstance = isAppWorkflowExist
                        ? this.getItemById(appWorkflowId)
                        : new ASAppWorkflow_1.ASAppWorkflow();
                    appWorkflowInstance.setState(enums_1.ASStateTypes.INITIALIZED);
                    appWorkflowInstance.setId(appWorkflowId || "");
                    appWorkflowInstance.setName(name);
                    appWorkflowInstance.setDependencyGraph(AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph());
                    appWorkflowInstance.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                        id: appWorkflowInstance.getId(),
                        type: "WORKFLOW",
                    }));
                    //   appWorkflowInstance.setWorkflow(workflow);
                    //clearing events already in appworkflow instance
                    //initialize events in ASAppWorkflow
                    if (events && appWorkflowInstance.getEvents().length === 0) {
                        for (const eventObj of events) {
                            const { event, eventHandlerType, eventHandler, errorMessage, dataMapping, id, } = eventObj;
                            _1.ASUtils.createMissingInstances(eventHandlerType, eventHandler);
                            const eventInstance = appWorkflowInstance.setEvent(event, eventHandlerType, eventHandler, id);
                            eventInstance.setId(id);
                            if (dataMapping) {
                                for (const key in dataMapping) {
                                    if (dataMapping.hasOwnProperty(key)) {
                                        const valueObject = dataMapping[key];
                                        eventInstance.setDataMapping(key, valueObject === null || valueObject === void 0 ? void 0 : valueObject.value);
                                    }
                                }
                            }
                            if (errorMessage) {
                                for (const key in errorMessage) {
                                    if (errorMessage.hasOwnProperty(key)) {
                                        eventInstance.setErrorMessage(key, errorMessage[key]);
                                    }
                                }
                            }
                        }
                    }
                    appWorkflowInstance.setState(enums_1.ASStateTypes.PARTIALLY_LOADED);
                    if (!isAppWorkflowExist) {
                        this.addItem(appWorkflowInstance);
                    }
                }
                this.pageSize = pageSize;
                this.totalRecords = (_a = data === null || data === void 0 ? void 0 : data.paging) === null || _a === void 0 ? void 0 : _a.totalRecords;
                if (this.getLength() > 0) {
                    yield this.bindWorkflowReferences(summary, appWorkflowData);
                }
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.APP_WF_FETCH_ERR);
            }
            finally {
                AppStudioSDK_1.AppStudioSDK.setAppState(enums_1.ASStateTypes.INITIALIZED);
            }
        });
        this.bindWorkflowReferences = (summary, data) => __awaiter(this, void 0, void 0, function* () {
            const currentWorkflowList = AppStudioSDK_1.AppStudioSDK.getAppManager()
                .getCurrentApp()
                .getWorkflowList();
            const uniqueWorkflows = [];
            data.forEach((workflowMap) => {
                if (!uniqueWorkflows.includes(workflowMap.workflowId)) {
                    uniqueWorkflows.push(workflowMap.workflowId);
                }
            });
            const wfPageSize = uniqueWorkflows.length > 0 ? uniqueWorkflows.length + 10 : 1;
            if (summary) {
                while (!currentWorkflowList.isAllSummaryRecordsFetched()) {
                    yield currentWorkflowList.fetchNextWorkflows(wfPageSize, summary);
                }
            }
            else {
                while (!currentWorkflowList.isAllRecordsFetched()) {
                    yield currentWorkflowList.fetchNextWorkflows(wfPageSize, summary);
                }
            }
            for (const wfMap of data) {
                const { appWorkflowId, workflowId } = wfMap;
                let workflow;
                const isWorkflowExist = currentWorkflowList.isItemExist(workflowId);
                if (isWorkflowExist) {
                    workflow = currentWorkflowList.getItemById(workflowId);
                }
                else {
                    workflow = yield new _1.ASWorkflow().fetchWorkflow(workflowId);
                }
                const appWorkflowInstance = this.getItemById(appWorkflowId);
                appWorkflowInstance.setWorkflow(workflow);
                appWorkflowInstance.setState(summary ? enums_1.ASStateTypes.PARTIALLY_LOADED : enums_1.ASStateTypes.LOADED);
            }
        });
        /**
         *
         * @param id workflow mapping id
         */
        this.delete = (id) => __awaiter(this, void 0, void 0, function* () {
            var _b;
            try {
                const workflowInstance = this.getItemById(id);
                if (!workflowInstance) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.INCORRECT_WORKFLOW_MAPPING_ID);
                }
                const dependencyGraph = workflowInstance
                    .getDependencyGraph()
                    .getItemById(id);
                const incomings = dependencyGraph === null || dependencyGraph === void 0 ? void 0 : dependencyGraph.getIncoming();
                const isReferencingDependencyExist = (incomings === null || incomings === void 0 ? void 0 : incomings.find((incomingNode) => incomingNode.getType() === "reference")) !== undefined;
                if (isReferencingDependencyExist) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.DELETE_ERR_DATA_MAPPING_INCLUDED.replace("${name}", (workflowInstance === null || workflowInstance === void 0 ? void 0 : workflowInstance.getName()) || "").replace("${type}", "workflow"));
                }
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const payload = (_b = workflowInstance
                    .getDependencyGraph()
                    .getItemById(id)) === null || _b === void 0 ? void 0 : _b.getIncoming();
                yield client.callApi("POST", `/workflows/${id}/delete-dependencies`, payload);
                // Handle removal
                workflowInstance.getDependencyGraph().removeDependencyNode(id);
                this.deleteItemById(id);
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.DELETE_WORKFLOW_ERR);
            }
        });
    }
}
exports.ASAppWorkflowList = ASAppWorkflowList;
