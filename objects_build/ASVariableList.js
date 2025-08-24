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
exports.ASVariableList = void 0;
const ASObjectList_1 = require("./ASObjectList");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
class ASVariableList extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.delete = (id) => __awaiter(this, void 0, void 0, function* () {
            var _a;
            const variable = this.getItemById(id);
            if (!variable) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.INCORRECT_VARIABLE_ID);
            }
            const dependencyGraph = variable.getDependencyGraph().getItemById(id);
            const incommings = dependencyGraph === null || dependencyGraph === void 0 ? void 0 : dependencyGraph.getIncoming();
            const isReferencingDependencyExist = (incommings === null || incommings === void 0 ? void 0 : incommings.find((incomingNode) => incomingNode.getType() === "reference")) !== undefined;
            if (isReferencingDependencyExist) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.DELETE_ERR_DATA_MAPPING_INCLUDED.replace("${name}", (variable === null || variable === void 0 ? void 0 : variable.getName()) || "").replace("${type}", "variable"));
            }
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const payload = (_a = variable
                    .getDependencyGraph()
                    .getItemById(id)) === null || _a === void 0 ? void 0 : _a.getIncoming();
                yield client.callApi("POST", `/variables/${id}/delete-dependencies`, payload);
                // Handle removal
                variable.getDependencyGraph().removeDependencyNode(id);
                this.deleteItemById(id);
            }
            catch (err) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.VARIABLE_DELETE_ERROR.replace("${name}", (variable === null || variable === void 0 ? void 0 : variable.getName()) || ""));
            }
        });
    }
}
exports.ASVariableList = ASVariableList;
