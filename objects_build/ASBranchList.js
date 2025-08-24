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
exports.ASBranchList = void 0;
const _1 = require(".");
const ASBranch_1 = require("./ASBranch");
const ASExpression_1 = require("./ASExpression");
const ASObjectList_1 = require("./ASObjectList");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ASDependencyGraph_1 = require("./dependency-graph/ASDependencyGraph");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
const enums_1 = require("./main/enums");
class ASBranchList extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.pageNumber = 0;
        this.isAllRecordsFetched = () => {
            if (this.totalRecords === 0) {
                return true;
            }
            if (!this.pageNumber || !this.pageSize || !this.totalRecords) {
                return false;
            }
            return this.pageNumber * this.pageSize >= this.totalRecords;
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
        this.addBranch = (branchName, isFunction, functionName) => {
            try {
                if (this.isItemExist(branchName)) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.DPLCTE_BRNCH_NME.replace("${name}", branchName));
                }
                if (isFunction) {
                    (0, ErrorHandler_1.throwError)(new Error(` The requested function "isFunction" implementation is not available.`), ErrorConstants_1.Error_Name.ADD_BRNCH_ERR);
                }
                const branch = new ASBranch_1.ASBranch();
                branch.setName(branchName);
                branch.setIsFunction(isFunction);
                if (isFunction && !functionName) {
                    throw new Error(`${branchName} :  ${ErrorConstants_1.ERROR_MESSAGES.BRNCH_FUNCTION_EMPTY}`);
                }
                if (isFunction && functionName) {
                    branch.setFunctionName(functionName);
                }
                this.addItem(branch);
                return branch;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.ADD_BRNCH_ERR);
            }
        };
        this.fetchNextBranches = (pageSize = 2) => __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                const appId = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getId();
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/apps/${appId}/branches?pageSize=${pageSize}&pageNumber=${this.incrementPageNumber()}`);
                const branchData = data === null || data === void 0 ? void 0 : data.data;
                this.pageSize = pageSize;
                this.totalRecords = (_a = data === null || data === void 0 ? void 0 : data.paging) === null || _a === void 0 ? void 0 : _a.totalRecords;
                const branchesArr = [];
                for (const branch of branchData) {
                    const { name, isFunction, functionName, expressions, id } = branch;
                    const isBranchExist = this.isItemExist(id);
                    const asBranch = isBranchExist ? this.getItemById(id) : new ASBranch_1.ASBranch();
                    asBranch.setState(enums_1.ASStateTypes.INITIALIZED);
                    asBranch.setName(name);
                    asBranch.setIsFunction(isFunction);
                    asBranch.setId(branch === null || branch === void 0 ? void 0 : branch.id);
                    asBranch.setDependencyGraph(AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph());
                    asBranch.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                        id: asBranch.getId(),
                        type: "BRANCH",
                    }));
                    if (isFunction) {
                        asBranch.setFunctionName(functionName);
                    }
                    const expressionsList = [];
                    if (expressions && (expressions === null || expressions === void 0 ? void 0 : expressions.length) > 0) {
                        for (const exp of expressions) {
                            const { statement, action, id } = exp;
                            const expressionInstance = new ASExpression_1.ASExpression();
                            expressionInstance.setParentRef(asBranch);
                            expressionInstance.setDependencyGraph(AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph());
                            expressionInstance.setId(id);
                            expressionInstance.setStatement(statement);
                            _1.ASUtils.createMissingInstances(action === null || action === void 0 ? void 0 : action.type, action === null || action === void 0 ? void 0 : action.value);
                            const actionInstance = expressionInstance.setAction(action === null || action === void 0 ? void 0 : action.type, action === null || action === void 0 ? void 0 : action.value);
                            for (const mapKey in action === null || action === void 0 ? void 0 : action.dataMapping) {
                                if (action.dataMapping.hasOwnProperty(mapKey)) {
                                    actionInstance.setDataMapping(mapKey, (_b = action.dataMapping[mapKey]) === null || _b === void 0 ? void 0 : _b.value);
                                }
                            }
                            expressionsList.push(expressionInstance);
                        }
                    }
                    asBranch.setExpressions(expressionsList);
                    asBranch.setState(enums_1.ASStateTypes.LOADED);
                    if (!isBranchExist) {
                        this.addItem(asBranch);
                    }
                    branchesArr.push(asBranch);
                }
                return branchesArr;
            }
            catch (e) {
                throw (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.FTCH_BRNCH);
            }
        });
        this.getBranchByExpression = () => { };
        this.delete = (id) => __awaiter(this, void 0, void 0, function* () {
            var _c;
            const branchInstance = this.getItemById(id);
            if (!branchInstance) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.INCORRECT_VARIABLE_ID);
            }
            const dependencyGraph = branchInstance.getDependencyGraph().getItemById(id);
            const incommings = dependencyGraph === null || dependencyGraph === void 0 ? void 0 : dependencyGraph.getIncoming();
            const isReferencingDependencyExist = (incommings === null || incommings === void 0 ? void 0 : incommings.find((incomingNode) => incomingNode.getType() === "reference")) !== undefined;
            if (isReferencingDependencyExist) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.DELETE_ERR_DATA_MAPPING_INCLUDED.replace("${name}", (branchInstance === null || branchInstance === void 0 ? void 0 : branchInstance.getName()) || "").replace("${type}", "branch"));
            }
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const payload = (_c = branchInstance
                    .getDependencyGraph()
                    .getItemById(id)) === null || _c === void 0 ? void 0 : _c.getIncoming();
                yield client.callApi("POST", `/branches/${id}/delete-dependencies`, payload);
                // Handle removal
                branchInstance.getDependencyGraph().removeDependencyNode(id);
                this.deleteItemById(id);
            }
            catch (err) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.BRANCH_DELETE_ERROR.replace("${name}", (branchInstance === null || branchInstance === void 0 ? void 0 : branchInstance.getName()) || ""));
            }
        });
    }
}
exports.ASBranchList = ASBranchList;
