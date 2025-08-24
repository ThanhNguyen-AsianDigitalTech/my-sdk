"use strict";
/**
 * in current implementation when we have events with ASAppWorkflows, we are pushing multiple screens as screenRef, so the issue is when if need to update ASAppWorkflow from current event instance we need to remove that screenRef from that ASAppWorkflow instance.
 * if we need to delete current event instance, in that time also we need to remove that screenRef from used ASAppWorkflow class
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASEvent = void 0;
const _1 = require("./");
const ASObject_1 = require("./ASObject");
const ASDataMappingValidator_1 = require("./ASDataMappingValidator");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
const enums_1 = require("./main/enums");
const uuid_1 = require("uuid");
class ASEvent extends ASObject_1.ASObject {
    constructor(eventType, handlerType, handler) {
        super();
        this.dataMapping = {};
        this.errorMessage = {};
        this.screenRefs = [];
        this.getHandlerInstance = (handlerType, handler) => {
            var _a, _b, _c, _d;
            const currentASApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
            switch (handlerType) {
                case "BRANCH":
                    return ((_a = currentASApp.getBranchList().getItemByName(handler)) !== null && _a !== void 0 ? _a : currentASApp.getBranchList().getItemById(handler));
                    break;
                case "WORKFLOW":
                    const appWorkflow = (_b = currentASApp.getWorkflowMappingList().getItemByName(handler)) !== null && _b !== void 0 ? _b : currentASApp.getWorkflowMappingList().getItemById(handler);
                    appWorkflow === null || appWorkflow === void 0 ? void 0 : appWorkflow.setScreenRefs(this.screenRefs);
                    return appWorkflow;
                    break;
                case "SCREEN":
                    return ((_c = currentASApp.getScreenList().getItemByName(handler)) !== null && _c !== void 0 ? _c : currentASApp.getScreenList().getItemById(handler));
                    break;
                case "VARIABLE":
                    return ((_d = currentASApp.getVariableList().getItemByName(handler)) !== null && _d !== void 0 ? _d : currentASApp.getVariableList().getItemById(handler));
                    break;
                case "NOTIFICATION":
                case "POPUP":
                case "SUBMIT":
                    return handler;
            }
        };
        this.setEvent = (eventType) => {
            this.event = eventType;
        };
        this.getEvent = () => {
            return this.event;
        };
        this.setEventHandlerType = (handlerType) => {
            this.eventHandlerType = handlerType;
        };
        this.getEventHandlerType = () => {
            return this.eventHandlerType;
        };
        this.setEventHandler = (handler) => {
            this.eventHandler = handler;
        };
        this.getEventHandler = () => {
            return this.eventHandler;
        };
        this.setDataMapping = (attribute, value) => {
            let nodeId = "";
            if (this.parentRef instanceof _1.ASWidget) {
                nodeId = this.parentRef.getScreenRef().getId();
            }
            else {
                nodeId = this.parentRef.getId();
            }
            // If it's already encoded -> set without validating
            if (_1.ASUtils.isDataMappingEncoded(attribute, value)) {
                this.dataMapping = Object.assign(Object.assign({}, this.dataMapping), { [attribute]: { value: value } });
                this.parentRef
                    .getDependencyGraph()
                    .addDataMappingReferences(nodeId, attribute, value, this, "event");
                return;
            }
            try {
                const dataMappingValidator = new ASDataMappingValidator_1.ASDataMappingValidator();
                if (this.eventHandler instanceof _1.ASAppWorkflow &&
                    this.eventHandler.getState() !== enums_1.ASStateTypes.INITIALIZED &&
                    this.eventHandler.getState() !== enums_1.ASStateTypes.PARTIALLY_LOADED) {
                    dataMappingValidator.validateDataMapping(attribute, value, enums_1.AttributeValidateTypes.WORKFLOW_INPUTS, this.screenRefs, this);
                }
                else if (this.eventHandler instanceof _1.ASScreen &&
                    this.eventHandler.getState() !== enums_1.ASStateTypes.INITIALIZED &&
                    this.eventHandler.getState() !== enums_1.ASStateTypes.PARTIALLY_LOADED) {
                    dataMappingValidator.validateDataMapping(attribute, value, enums_1.AttributeValidateTypes.SCREEN_PARAMS, this.screenRefs, this);
                }
                else if (this.eventHandler instanceof _1.ASVariable &&
                    this.eventHandler.getState() !== enums_1.ASStateTypes.INITIALIZED &&
                    this.eventHandler.getState() !== enums_1.ASStateTypes.PARTIALLY_LOADED) {
                    dataMappingValidator.validateDataMapping("", value, enums_1.AttributeValidateTypes.NONE, this.screenRefs, this);
                }
                // this.dataMapping[attribute] = { value: value };
                const encode = _1.ASUtils.encodeDataMapping(attribute, value, this.eventHandler, this.screenRefs[this.screenRefs.length - 1]);
                if (encode.attribute in this.dataMapping) {
                    this.removeDataMapping(attribute);
                }
                this.dataMapping = Object.assign(Object.assign({}, this.dataMapping), { [encode.attribute]: { value: encode.dataMap } });
                this.parentRef
                    .getDependencyGraph()
                    .addDataMappingReferences(nodeId, encode.attribute, encode.dataMap, this, "event");
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SET_DATA_MAPPING_ERR);
            }
        };
        this.getDataMapping = (decode = true) => {
            if (decode) {
                const result = {};
                for (const key in this.dataMapping) {
                    if (this.dataMapping.hasOwnProperty(key)) {
                        const value = this.dataMapping[key].value;
                        const decoded = _1.ASUtils.decodeDataMapping(key, value, this.eventHandler, this.screenRefs[this.screenRefs.length - 1]);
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
        this.removeDataMapping = (key, encoded = false) => {
            let reference = "";
            if (encoded) {
                reference = key;
            }
            else {
                if (this.eventHandler instanceof _1.ASScreen) {
                    const referenceObject = this.eventHandler
                        .getScreenParams()
                        .getItemByName(key);
                    reference = (referenceObject === null || referenceObject === void 0 ? void 0 : referenceObject.getId()) || "";
                }
                else if (this.eventHandler instanceof _1.ASAppWorkflow) {
                    const referenceObject = this.eventHandler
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
                const dependencyGraph = this.parentRef.getDependencyGraph();
                const dataMap = this.dataMapping[reference].value;
                const srcId = this.parentRef instanceof _1.ASWidget
                    ? this.parentRef.getScreenRef().getId()
                    : this.parentRef.getId();
                dependencyGraph.removeDataMappingReferences(srcId, reference, dataMap, this, "event");
                delete this.dataMapping[reference];
            }
            else {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.MAP_NAME_NT_FND.replace("${key}", key));
            }
        };
        this.setErrorMessage = (field, message) => {
            this.errorMessage[field] = message;
        };
        this.getErrorMessage = () => {
            return this.errorMessage;
        };
        this.getEventHandlerName = () => {
            if (this.eventHandler instanceof _1.ASAppWorkflow ||
                this.eventHandler instanceof _1.ASBranch ||
                this.eventHandler instanceof _1.ASScreen ||
                this.eventHandler instanceof _1.ASNotification ||
                this.eventHandler instanceof _1.ASVariable) {
                return this.eventHandler.getName();
            }
            return this.eventHandler;
        };
        this.getEventHandlerId = () => {
            if (this.eventHandler instanceof _1.ASAppWorkflow ||
                this.eventHandler instanceof _1.ASBranch ||
                this.eventHandler instanceof _1.ASScreen ||
                this.eventHandler instanceof _1.ASNotification ||
                this.eventHandler instanceof _1.ASVariable) {
                return this.eventHandler.getId();
            }
            return this.eventHandler;
        };
        this.addScreenRef = (screenRef) => {
            this.screenRefs.push(screenRef);
        };
        this.setScreenRefs = (screenRefs) => {
            this.screenRefs = screenRefs;
        };
        this.setParentRef = (ref) => {
            this.parentRef = ref;
        };
        this.save = () => { };
        const handlerInstance = this.getHandlerInstance(handlerType, handler);
        if (handlerInstance) {
            this.setEvent(eventType);
            this.setEventHandlerType(handlerType);
            this.setEventHandler(handlerInstance);
            this.setId((0, uuid_1.v4)());
        }
        else {
            throw new Error(ErrorConstants_1.ERROR_MESSAGES.HANDLER_NOT_AVAILABLE.replace("${handlerType}", handlerType).replace("${handler}", handler));
        }
    }
    getParentRefType() {
        if (this.parentRef instanceof _1.ASScreen) {
            return "SCREEN";
        }
        if (this.parentRef instanceof _1.ASAppWorkflow) {
            return "WORKFLOW";
        }
        if (this.parentRef instanceof _1.ASBranch) {
            return "BRANCH";
        }
        if (this.parentRef instanceof _1.ASWidget) {
            return "WIDGET";
        }
    }
    getParentRef() {
        return this.parentRef;
    }
}
exports.ASEvent = ASEvent;
