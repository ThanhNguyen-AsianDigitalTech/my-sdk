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
exports.ASWorkflowList = void 0;
const __1 = require("..");
const ASObjectList_1 = require("../ASObjectList");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const ASWorkflowInfo_1 = require("./ASWorkflowInfo");
class ASWorkflowList extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.pageNumber = 0;
        this.getPageNumber = () => {
            return this.pageNumber;
        };
        this.getPageSize = () => {
            return this.pageSize;
        };
        this.getTotalRecords = () => {
            return this.totalRecords;
        };
        this.fetchNextWorkflows = (paginationOptions) => __awaiter(this, void 0, void 0, function* () {
            var _a, e_1, _b, _c;
            var _d;
            try {
                this.clear();
                const client = yield __1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/workflows`, undefined, Object.assign({ pageNumber: paginationOptions.pageNumber, pageSize: paginationOptions.pageSize, sort: __1.ASUtils.generateSortString(paginationOptions) }, (paginationOptions.search || {})));
                const wfList = data === null || data === void 0 ? void 0 : data.data;
                const workflowList = [];
                try {
                    for (var _e = true, wfList_1 = __asyncValues(wfList), wfList_1_1; wfList_1_1 = yield wfList_1.next(), _a = wfList_1_1.done, !_a;) {
                        _c = wfList_1_1.value;
                        _e = false;
                        try {
                            const workflow = _c;
                            const workflowInstance = new __1.ASWorkflow();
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
                                ((_d = workflow === null || workflow === void 0 ? void 0 : workflow.workflowLibrary) === null || _d === void 0 ? void 0 : _d.length) > 0) {
                                const libInfo = workflow === null || workflow === void 0 ? void 0 : workflow.workflowLibrary[0];
                                if (libInfo.id && libInfo.title) {
                                    workflowInstance.setWorkflowLibraryInfo(libInfo.id, libInfo.title);
                                }
                            }
                            workflowList.push(workflowInstance);
                        }
                        finally {
                            _e = true;
                        }
                    }
                }
                catch (e_1_1) { e_1 = { error: e_1_1 }; }
                finally {
                    try {
                        if (!_e && !_a && (_b = wfList_1.return)) yield _b.call(wfList_1);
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
    }
}
exports.ASWorkflowList = ASWorkflowList;
