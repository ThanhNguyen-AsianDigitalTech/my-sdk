"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASAction = void 0;
const ASAppWorkflow_1 = require("./ASAppWorkflow");
const ASBranch_1 = require("./ASBranch");
const ASNotification_1 = require("./ASNotification");
const ASScreen_1 = require("./ASScreen");
const ASVariable_1 = require("./ASVariable");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ASUtils_1 = require("./main/ASUtils");
class ASAction {
    constructor(type, value) {
        var _a;
        this.dataMapping = {};
        this.getHandlerInstance = (handlerType, handler) => {
            var _a, _b, _c;
            const currentASApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
            switch (handlerType) {
                case "BRANCH":
                    return ((_a = currentASApp.getBranchList().getItemByName(handler)) !== null && _a !== void 0 ? _a : currentASApp.getBranchList().getItemById(handler));
                case "WORKFLOW":
                    const appWorkflow = (_b = currentASApp.getWorkflowMappingList().getItemByName(handler)) !== null && _b !== void 0 ? _b : currentASApp.getWorkflowMappingList().getItemById(handler);
                    return appWorkflow;
                case "SCREEN":
                    return ((_c = currentASApp.getScreenList().getItemByName(handler)) !== null && _c !== void 0 ? _c : currentASApp.getScreenList().getItemById(handler));
                case "NOTIFICATION":
                    return handler;
            }
        };
        // public setType = (type: ASActionType) => {
        //   this.type = type;
        // };
        // public setValue = (value: string) => {
        //   this.value = value;
        // };
        this.getType = () => {
            return this.type;
        };
        this.getValue = (decode = true) => {
            var _a, _b;
            if (decode) {
                return (_a = this.getActionHandlerName()) !== null && _a !== void 0 ? _a : "";
            }
            return (_b = this.getActionHandlerId()) !== null && _b !== void 0 ? _b : "";
        };
        this.getDataMapping = (decode = true) => {
            if (decode) {
                const result = {};
                for (const key in this.dataMapping) {
                    if (this.dataMapping.hasOwnProperty(key)) {
                        const value = this.dataMapping[key].value;
                        const decoded = ASUtils_1.ASUtils.decodeDataMapping(key, value, this.actionHandler);
                        const decodedKey = decoded.attribute;
                        if (decodedKey && decoded.dataMap !== undefined) {
                            result[decodedKey] = { value: decoded.dataMap };
                        }
                    }
                }
                return result;
            }
            return this.dataMapping;
        };
        this.setDataMapping = (mapKey, value) => {
            if (ASUtils_1.ASUtils.isDataMappingEncoded(mapKey, value)) {
                this.dataMapping[mapKey] = { value: value };
                this.parentRef
                    .getDependencyGraph()
                    .addDataMappingReferences(this.parentRef.getParentRef().getId(), mapKey, value, this.parentRef, "expression");
                return;
            }
            const encoded = ASUtils_1.ASUtils.encodeDataMapping(mapKey, value, this.actionHandler);
            if (encoded.attribute in this.dataMapping) {
                this.removeDataMapping(mapKey);
            }
            this.dataMapping[encoded.attribute] = { value: encoded.dataMap };
            this.parentRef
                .getDependencyGraph()
                .addDataMappingReferences(this.parentRef.getParentRef().getId(), encoded.attribute, encoded.dataMap, this.parentRef, "expression");
        };
        this.type = type;
        const handlerInstance = this.getHandlerInstance(type, value);
        if (handlerInstance) {
            this.actionHandler = handlerInstance;
            this.value = (_a = this.getActionHandlerId()) !== null && _a !== void 0 ? _a : value;
        }
        else {
            throw new Error(ErrorConstants_1.ERROR_MESSAGES.HANDLER_NOT_AVAILABLE.replace("${handlerType}", type).replace("${handler}", value));
        }
    }
    getActionHandler() {
        return this.actionHandler;
    }
    getActionHandlerId() {
        if (this.actionHandler instanceof ASAppWorkflow_1.ASAppWorkflow ||
            this.actionHandler instanceof ASBranch_1.ASBranch ||
            this.actionHandler instanceof ASScreen_1.ASScreen ||
            this.actionHandler instanceof ASNotification_1.ASNotification ||
            this.actionHandler instanceof ASVariable_1.ASVariable) {
            return this.actionHandler.getId();
        }
        return this.actionHandler;
    }
    getActionHandlerName() {
        if (this.actionHandler instanceof ASAppWorkflow_1.ASAppWorkflow ||
            this.actionHandler instanceof ASBranch_1.ASBranch ||
            this.actionHandler instanceof ASScreen_1.ASScreen ||
            this.actionHandler instanceof ASNotification_1.ASNotification ||
            this.actionHandler instanceof ASVariable_1.ASVariable) {
            return this.actionHandler.getName();
        }
        return this.actionHandler;
    }
    removeDataMapping(key, encoded = false) {
        let reference = "";
        if (encoded) {
            reference = key;
        }
        else {
            if (this.actionHandler instanceof ASScreen_1.ASScreen) {
                const referenceObject = this.actionHandler
                    .getScreenParams()
                    .getItemByName(key);
                reference = (referenceObject === null || referenceObject === void 0 ? void 0 : referenceObject.getId()) || "";
            }
            else if (this.actionHandler instanceof ASAppWorkflow_1.ASAppWorkflow) {
                const referenceObject = this.actionHandler
                    .getWorkflow()
                    .getInputs()
                    .find((input) => input.getName() === key);
                reference = (referenceObject === null || referenceObject === void 0 ? void 0 : referenceObject.getId()) || "";
            }
            else {
                reference = key;
            }
        }
        if (this.dataMapping.hasOwnProperty(reference)) {
            const dataMap = this.dataMapping[key].value;
            this.getParentRef()
                .getDependencyGraph()
                .removeDataMappingReferences(this.parentRef.getId(), reference, dataMap, this.getParentRef(), "expression");
            delete this.dataMapping[reference];
        }
    }
    setParentRef(parentRef) {
        this.parentRef = parentRef;
    }
    getParentRef() {
        return this.parentRef;
    }
}
exports.ASAction = ASAction;
