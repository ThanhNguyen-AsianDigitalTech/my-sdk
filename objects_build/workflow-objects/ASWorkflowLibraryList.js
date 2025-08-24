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
exports.ASWorkflowLibraryList = void 0;
const ASWorkflowLibrary_1 = require("./ASWorkflowLibrary");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const ASObjectList_1 = require("../ASObjectList");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
class ASWorkflowLibraryList extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.fetchWorkflowLibraryList = () => __awaiter(this, void 0, void 0, function* () {
            var _a, e_1, _b, _c;
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/workflow-libraries`);
                const wfLibs = data === null || data === void 0 ? void 0 : data.data;
                this.clear();
                try {
                    for (var _d = true, wfLibs_1 = __asyncValues(wfLibs), wfLibs_1_1; wfLibs_1_1 = yield wfLibs_1.next(), _a = wfLibs_1_1.done, !_a;) {
                        _c = wfLibs_1_1.value;
                        _d = false;
                        try {
                            const library = _c;
                            const wfLibraryInstance = new ASWorkflowLibrary_1.ASWorkflowLibrary();
                            wfLibraryInstance.setId(library.id);
                            wfLibraryInstance.setName(library.title);
                            wfLibraryInstance.setSummary(library.summary);
                            wfLibraryInstance.setVersion(library.version);
                            this.addItem(wfLibraryInstance);
                        }
                        finally {
                            _d = true;
                        }
                    }
                }
                catch (e_1_1) { e_1 = { error: e_1_1 }; }
                finally {
                    try {
                        if (!_d && !_a && (_b = wfLibs_1.return)) yield _b.call(wfLibs_1);
                    }
                    finally { if (e_1) throw e_1.error; }
                }
            }
            catch (e) {
                throw (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.FTCH_WRKFL_LIB_LST_ERR);
            }
        });
        this.createWorkflowLibrary = (title, summary, version) => __awaiter(this, void 0, void 0, function* () {
            try {
                const payload = {
                    title: title,
                    summary: summary,
                    version: version,
                };
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("POST", `/workflow-libraries`, payload);
                const workflowLibrary = new ASWorkflowLibrary_1.ASWorkflowLibrary(data === null || data === void 0 ? void 0 : data.title);
                workflowLibrary.setId(data === null || data === void 0 ? void 0 : data.id);
                workflowLibrary.setVersion(data === null || data === void 0 ? void 0 : data.version);
                workflowLibrary.setSummary(data === null || data === void 0 ? void 0 : data.summary);
                this.addItem(workflowLibrary);
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.WORKFL_LIB_CREATE_ERR);
            }
        });
        this.getDefaultWorkflowLibraryList = () => { };
        this.addWorkflowLibrary = (workflowLibrary) => {
            this.addItem(workflowLibrary);
        };
        this.search = () => __awaiter(this, void 0, void 0, function* () { });
    }
}
exports.ASWorkflowLibraryList = ASWorkflowLibraryList;
