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
exports.ASBranch = void 0;
const ASExpression_1 = require("./ASExpression");
const ASObject_1 = require("./ASObject");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ASObjectList_1 = require("./ASObjectList");
const enums_1 = require("./main/enums");
class ASBranch extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.expressions = new ASObjectList_1.ASObjectList();
        this.setIsFunction = (isFunc) => {
            this.isFunction = isFunc;
        };
        this.getIsFunction = () => {
            return this.isFunction;
        };
        this.setFunctionName = (funcName) => {
            this.functionName = funcName;
        };
        this.getFunctionName = () => {
            return this.functionName;
        };
        this.addExpression = (statement, actionHandlerType, handler) => {
            // Validate screen availability if the action type is SCREEN
            // Not validate when branch state is in INITIALIZED
            if (this.getState() !== enums_1.ASStateTypes.INITIALIZED &&
                this.getState() !== enums_1.ASStateTypes.PARTIALLY_LOADED) {
                if (actionHandlerType === "SCREEN") {
                    const screenExists = this.validateScreenAvailability(handler);
                    if (!screenExists) {
                        (0, ErrorHandler_1.throwError)(new Error(`The specified screen '${handler}' is not available. Please ensure the screen exists before adding an expression.`), ErrorConstants_1.Error_Name.ADD_EXPR_ERR);
                    }
                }
                // Validate workflow availability if the action type is WORKFLOW
                if (actionHandlerType === "WORKFLOW") {
                    const workflowExists = this.validateWorkflowAvailability(handler);
                    if (!workflowExists) {
                        (0, ErrorHandler_1.throwError)(new Error(`The specified workflow '${handler}' is not available. Please ensure the workflow exists before adding an expression.`), ErrorConstants_1.Error_Name.ADD_EXPR_ERR);
                    }
                }
            }
            const exp = new ASExpression_1.ASExpression();
            exp.setDependencyGraph(this.getDependencyGraph());
            exp.setParentRef(this);
            exp.setStatement(statement);
            exp.setAction(actionHandlerType, handler);
            exp.setDependencyGraph(this.getDependencyGraph());
            this.expressions.addItem(exp);
            return exp.getAction();
        };
        this.setExpressions = (expressions) => {
            this.expressions.clear();
            for (const expression of expressions) {
                this.expressions.addItem(expression);
            }
        };
        this.getexpressions = () => {
            return Array.from(this.expressions);
        };
        this.removeExpression = (id) => {
            const expression = this.expressions.getItemById(id);
            expression &&
                this.getDependencyGraph().removeExpressionConnectionNode(expression);
            this.expressions.deleteItemById(id);
        };
    }
    validateScreenAvailability(screenName) {
        const screenList = AppStudioSDK_1.AppStudioSDK.getAppManager()
            .getCurrentApp()
            .getScreenList()
            .getItemByName(screenName);
        return screenList !== undefined;
    }
    validateWorkflowAvailability(workflowName) {
        const workflow = AppStudioSDK_1.AppStudioSDK.getAppManager()
            .getCurrentApp()
            .getWorkflowMappingList()
            .getItemByName(workflowName);
        return workflow !== undefined;
    }
    getPayload() {
        return {
            id: this.id,
            isFunction: this.isFunction,
            functionName: this.functionName,
            expressions: Array.from(this.expressions).map((e) => ({
                id: e.getId(),
                statement: e.getStatement(false),
                action: {
                    type: e.getAction().getType(),
                    value: e.getAction().getValue(false),
                    dataMapping: e.getAction().getDataMapping(false),
                },
            })),
            name: this.name,
        };
    }
    save() {
        return __awaiter(this, void 0, void 0, function* () {
            const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
            const payload = this.getPayload();
            try {
                yield client.callApi("PUT", `/branches/${this.getId()}`, payload);
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SAVE_BRNCH_ERR);
            }
        });
    }
}
exports.ASBranch = ASBranch;
