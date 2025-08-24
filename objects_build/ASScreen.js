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
exports.ASScreen = void 0;
const ASObject_1 = require("./ASObject");
const ASScreenComponentList_1 = require("./ASScreenComponentList");
const ASWidgetList_1 = require("./ASWidgetList");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const fast_json_patch_1 = require("fast-json-patch");
const ASEvent_1 = require("./ASEvent");
const ASScreenComponent_1 = require("./ASScreenComponent");
const enums_1 = require("./main/enums");
const ASDataMappingValidator_1 = require("./ASDataMappingValidator");
const enums_2 = require("./main/enums");
const ASWidgetLibrary_1 = __importDefault(require("./main/ASWidgetLibrary"));
const constants_1 = require("./assets/constants");
const ASObjectList_1 = require("./ASObjectList");
const ASTestSuite_1 = require("./test-suite/ASTestSuite");
const ASScreenLibrary_1 = require("./main/ASScreenLibrary");
const ASScreenTestCaseGenerator_1 = require("./test-suite/ASScreenTestCaseGenerator");
const ASUtils_1 = require("./main/ASUtils");
const ASScreenParameter_1 = require("./ASScreenParameter");
const ASDependencyGraph_1 = require("./dependency-graph/ASDependencyGraph");
class ASScreen extends ASObject_1.ASObject {
    constructor(name, type) {
        super();
        this.screenParams = new ASObjectList_1.ASObjectList();
        this.components = new ASScreenComponentList_1.ASScreenComponentList();
        this.widgetList = new ASWidgetList_1.ASWidgetList();
        this.dataMapping = {};
        this.events = new ASObjectList_1.ASObjectList();
        this.options = {};
        this.testSuite = new ASTestSuite_1.ASTestSuite();
        this.metadata = {};
        this.setDefaults = () => {
            this.setNavigationType("stack");
            this.setIsLoginRequired(false);
            this.setFirstScreen(false);
            this.setLastUpdatedTime();
            this.useSafeArea(true);
        };
        this.getTabTitle = () => {
            return this.tabTitle;
        };
        this.setTabTitle = (tabTitle) => {
            this.tabTitle = tabTitle;
        };
        this.setGroupName = (groupName) => {
            try {
                if (this.getNavigationType() !== "tab") {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.NAVIGATION_TYPE_ERROR);
                }
                const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
                const navigator = currentApp
                    .getBottomTabNavigators()
                    .getItemByName(groupName);
                if (!navigator) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_BOTTOM_NAVIGATOR);
                }
                else {
                    const isScreenExist = Array.from(navigator.getTabs()).includes(this.getName());
                    if (!isScreenExist) {
                        navigator.addTabs(this.getName());
                    }
                    if (this.groupName &&
                        this.groupName !== "" &&
                        this.groupName !== groupName) {
                        const previousNavigator = currentApp
                            .getBottomTabNavigators()
                            .getItemByName(this.groupName);
                        previousNavigator === null || previousNavigator === void 0 ? void 0 : previousNavigator.getTabs().deleteItemByName(this.getName());
                    }
                    this.groupName = navigator.getId();
                }
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SET_GRP_NME_ERR);
            }
        };
        this.getGroupName = () => {
            const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
            const navigator = currentApp
                .getBottomTabNavigators()
                .getItemById(this.groupName);
            return (navigator === null || navigator === void 0 ? void 0 : navigator.getName()) || "";
        };
        this.getScreenName = () => {
            return this.name;
        };
        this.useSafeArea = (enableSafeArea) => {
            this.options[constants_1.SCREEN_OPTIONS.SAFE_AREA] = enableSafeArea;
        };
        this.getSafeArea = () => {
            return this.options[constants_1.SCREEN_OPTIONS.SAFE_AREA];
        };
        this.isValidHexColor = (hex) => {
            // Check if the string matches the hex color pattern
            const hexColorPattern = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/;
            return hexColorPattern.test(hex);
        };
        this.setBackgroundColor = (color) => {
            if (this.isValidHexColor(color)) {
                this.options[constants_1.SCREEN_OPTIONS.BACKGROUND_COLOR] = color;
            }
            else {
                (0, ErrorHandler_1.throwError)(ErrorConstants_1.ERROR_MESSAGES.COLOR_CODE_INVALID, ErrorConstants_1.Error_Name.SET_SCR_BCKGRND_CLR);
            }
        };
        this.getBackgroundColor = () => {
            return this.options[constants_1.SCREEN_OPTIONS.BACKGROUND_COLOR];
        };
        this.setFirstScreen = (firstScreen) => {
            if (this.type) {
                return;
            }
            try {
                const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
                if (firstScreen) {
                    const checkFirstScreenAvailable = currentApp
                        .getScreenList()
                        .getFirstScreen();
                    if (checkFirstScreenAvailable &&
                        checkFirstScreenAvailable.getName() !== this.getName()) {
                        throw new Error(ErrorConstants_1.ERROR_MESSAGES.FIRST_SCR_ALREADY_DEFINED.replace("${name}", checkFirstScreenAvailable.getName()));
                    }
                    else {
                        this.firstScreen = firstScreen;
                    }
                }
                this.firstScreen = firstScreen;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SET_FIRST_SCR_ERR);
            }
        };
        this.getFirstScreen = () => {
            return this.firstScreen;
        };
        this.getId = () => {
            return this.id;
        };
        this.setId = (id) => {
            this.id = id;
            this.testSuite.setScreenId(id);
        };
        this.getNavigationType = () => {
            return this.navigationType;
        };
        this.setNavigationType = (navigationType, tabTitle) => {
            this.navigationType = navigationType;
            if (tabTitle) {
                this.tabTitle = tabTitle;
            }
            if (navigationType === "stack") {
                if (this.groupName) {
                    const currentBottomTabNavigator = AppStudioSDK_1.AppStudioSDK.getAppManager()
                        .getCurrentApp()
                        .getBottomTabNavigators()
                        .getItemById(this.groupName);
                    currentBottomTabNavigator === null || currentBottomTabNavigator === void 0 ? void 0 : currentBottomTabNavigator.getTabs().deleteItemByName(this.name);
                    this.groupName = "";
                    this.tabTitle = "";
                }
            }
            if (navigationType === "tab") {
                this.setGroupName("default");
            }
        };
        this.getScreenParams = () => {
            return this.screenParams;
        };
        this.setScreenParams = (screenParams) => {
            this.screenParams = screenParams;
        };
        this.addScreenParams = (paramName, paramType) => {
            const isItemExist = this.screenParams.isItemExist(paramName);
            if (isItemExist) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.SCR_PARAM_EXIST.replace("${param}", paramName));
            }
            const param = new ASScreenParameter_1.ASScreenParameter();
            param.setName(paramName);
            param.setDataType(paramType);
            this.screenParams.addItem(param);
            return param;
        };
        this.removeScreenParam = (id) => __awaiter(this, void 0, void 0, function* () {
            var _a;
            const screenParamInstance = this.screenParams.getItemById(id);
            try {
                if (!screenParamInstance) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.INCORRECT_SCR_PARAM_ID);
                }
                // Delete the dependency tree for that param as well
                const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
                const dependencyGraph = this.getDependencyGraph().getItemById(this.id);
                const incomings = dependencyGraph === null || dependencyGraph === void 0 ? void 0 : dependencyGraph.getIncoming();
                const outgoings = dependencyGraph === null || dependencyGraph === void 0 ? void 0 : dependencyGraph.getOutgoing();
                const isReferencesExist = outgoings === null || outgoings === void 0 ? void 0 : outgoings.find((outgoing) => outgoing.getTarget() === id ||
                    outgoing.getDataMapping().find((dtMap) => dtMap.getFactor() === id));
                if (isReferencesExist) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.DELETE_SCR_PARAM_DATA_MAPPING_INCLUDED.replace("${name}", screenParamInstance.getName()));
                }
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                yield client.callApi("POST", `/screen-parameters/${id}/delete-dependencies`, (_a = this.getDependencyGraph().getItemById(this.id)) === null || _a === void 0 ? void 0 : _a.getIncoming());
                incomings === null || incomings === void 0 ? void 0 : incomings.forEach((incoming) => {
                    const source = incoming.getSource();
                    const connection = incoming.getConnection();
                    const dataMapping = incoming.getDataMapping();
                    const widgetId = incoming.getWidget();
                    const sourceDependencyGraph = this.getDependencyGraph().getItemById(source);
                    const sourceType = sourceDependencyGraph === null || sourceDependencyGraph === void 0 ? void 0 : sourceDependencyGraph.getType();
                    dataMapping.forEach((dtMap) => {
                        if (dtMap.getKey() === id) {
                            switch (sourceType) {
                                case "SCREEN":
                                    {
                                        const sourceScreen = currentApp
                                            .getScreenList()
                                            .getItemById(source);
                                        if (widgetId) {
                                            const widget = sourceScreen === null || sourceScreen === void 0 ? void 0 : sourceScreen.getWidgetList().getItemById(widgetId);
                                            const event = widget === null || widget === void 0 ? void 0 : widget.getEvents().find((event) => event.getId() === connection.getId());
                                            event === null || event === void 0 ? void 0 : event.removeDataMapping(dtMap.getKey(), true);
                                            AppStudioSDK_1.AppStudioSDK.getHistoryManager().addSnapshot("", sourceScreen === null || sourceScreen === void 0 ? void 0 : sourceScreen.getPayload(), sourceScreen === null || sourceScreen === void 0 ? void 0 : sourceScreen.getId());
                                        }
                                        else {
                                            const event = sourceScreen === null || sourceScreen === void 0 ? void 0 : sourceScreen.getEvents().find((event) => event.getId() === connection.getId());
                                            event === null || event === void 0 ? void 0 : event.removeDataMapping(dtMap.getKey(), true);
                                            AppStudioSDK_1.AppStudioSDK.getHistoryManager().addSnapshot("", sourceScreen === null || sourceScreen === void 0 ? void 0 : sourceScreen.getPayload(), sourceScreen === null || sourceScreen === void 0 ? void 0 : sourceScreen.getId());
                                        }
                                    }
                                    break;
                                case "WORKFLOW":
                                    {
                                        const sourceWorkflow = currentApp
                                            .getWorkflowMappingList()
                                            .getItemById(source);
                                        const event = sourceWorkflow === null || sourceWorkflow === void 0 ? void 0 : sourceWorkflow.getEvents().find((event) => event.getId() === connection.getId());
                                        event === null || event === void 0 ? void 0 : event.removeDataMapping(dtMap.getKey(), true);
                                    }
                                    break;
                                case "BRANCH": {
                                    const sourceBranch = currentApp
                                        .getBranchList()
                                        .getItemById(source);
                                    const expression = sourceBranch === null || sourceBranch === void 0 ? void 0 : sourceBranch.getexpressions().find((expression) => expression.getId() === connection.getId());
                                    expression === null || expression === void 0 ? void 0 : expression.getAction().removeDataMapping(dtMap.getKey(), true);
                                }
                            }
                        }
                    });
                });
                this.screenParams.deleteItemById(id);
                AppStudioSDK_1.AppStudioSDK.getHistoryManager().addSnapshot("", this.getPayload(), this.getName());
            }
            catch (error) {
                (0, ErrorHandler_1.throwError)(error, ErrorConstants_1.Error_Name.SCR_PARAMETER_DLT_ERR);
            }
            return this.screenParams;
        });
        this.getTabIcon = () => {
            return this.tabIcon;
        };
        this.setTabIcon = (tabIcon) => {
            this.tabIcon = tabIcon;
        };
        this.getIsLoginRequired = () => {
            return this.isLoginRequired;
        };
        this.setIsLoginRequired = (isLoginRequired) => {
            this.isLoginRequired = isLoginRequired;
        };
        this.addComponent = (componentName) => {
            const component = new ASScreenComponent_1.ASScreenComponent();
            component.setName(componentName);
            this.getComponentList().addItem(component);
            return component;
        };
        this.getComponentList = () => {
            return this.components;
        };
        this.removeComponent = (componentName) => {
            this.getComponentList().deleteItemByName(componentName);
        };
        this.getWidgetList = () => {
            return this.widgetList;
        };
        this.getDataMapping = (decode = true) => {
            if (decode) {
                const result = {};
                for (const key in this.dataMapping) {
                    if (this.dataMapping.hasOwnProperty(key)) {
                        const value = this.dataMapping[key];
                        const decoded = ASUtils_1.ASUtils.decodeDataMapping(key, value, undefined, this, true);
                        const decodedKey = decoded.attribute;
                        if (decodedKey && decoded.dataMap !== undefined) {
                            result[decodedKey] = decoded.dataMap;
                        }
                    }
                }
                return result;
            }
            return this.dataMapping;
        };
        // public setDataMapping = (dataMap: ASConfigObject) => {
        //   this.dataMapping = dataMap;
        // };
        this.setDataMapping = (attribute, value) => {
            if (ASUtils_1.ASUtils.isDataMappingEncoded(attribute, value)) {
                this.dataMapping = Object.assign(Object.assign({}, this.dataMapping), { [attribute]: value });
                const widget = this.getWidgetList().getItemById(attribute);
                this.getDependencyGraph().addDataMappingReferences(this.getId(), attribute, value, widget, "widget");
                return;
            }
            try {
                if (this.getState() !== enums_1.ASStateTypes.INITIALIZED &&
                    this.getState() !== enums_1.ASStateTypes.PARTIALLY_LOADED) {
                    const dataMappingValidator = new ASDataMappingValidator_1.ASDataMappingValidator();
                    dataMappingValidator.validateDataMapping(attribute, value, enums_1.AttributeValidateTypes.WIDGET, [this]);
                }
                const encodeDataMapping = ASUtils_1.ASUtils.encodeDataMapping(attribute, value, undefined, this, true);
                if (encodeDataMapping.attribute in this.dataMapping) {
                    this.removeDataMapping(attribute);
                }
                this.dataMapping = Object.assign(Object.assign({}, this.dataMapping), { [encodeDataMapping.attribute]: encodeDataMapping.dataMap });
                const widget = this.getWidgetList().getItemById(encodeDataMapping.attribute);
                this.getDependencyGraph().addDataMappingReferences(this.getId(), encodeDataMapping.attribute, encodeDataMapping.dataMap, widget, "widget");
            }
            catch (err) {
                // AppStudioSDK.getAppManager().getCurrentApp().downloadAppDefinition();
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SET_DATA_MAPPING_ERR);
            }
        };
        this.removeDataMapping = (attribute, encoded = false) => {
            var _a;
            const widget = encoded
                ? attribute
                : (_a = this.getWidgetList().getItemByName(attribute)) === null || _a === void 0 ? void 0 : _a.getId();
            const widgetInstance = encoded
                ? this.getWidgetList().getItemById(attribute)
                : this.getWidgetList().getItemByName(attribute);
            if (widget && widgetInstance) {
                const dataMap = this.dataMapping[widget];
                delete this.dataMapping[widget];
                this.getDependencyGraph().removeDataMappingReferences(this.getId(), widget, dataMap, widgetInstance, "widget");
            }
            else {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.MAP_NAME_NT_FND.replace("${key}", attribute));
            }
        };
        this.addWidget = (widgetType, label, name) => __awaiter(this, void 0, void 0, function* () {
            if (this.getWidgetList().getLength() > 0) {
                const rootContainer = this.getWidgetList().getRootContainer();
                const formContainer = this.getWidgetList().isFormWidgetExist();
                let widget;
                if (formContainer) {
                    widget = yield formContainer.addWidget(widgetType, label, name);
                }
                else {
                    widget = yield rootContainer.addWidget(widgetType, label, name);
                }
                widget.setDependencyGraph(this.getDependencyGraph());
                return widget;
            }
            else {
                // const widgetName = generateWidgetName(ASWidgetTypes.AS_CONTAINER);
                const rootWidget = yield ASWidgetLibrary_1.default.cloneBaseWidget(enums_2.ASWidgetTypes.AS_CONTAINER);
                // rootWidget.setName(widgetName);
                rootWidget.setOrder(0);
                rootWidget.setScreenRef(this);
                rootWidget.setDependencyGraph(this.getDependencyGraph());
                const labelWidget = yield rootWidget.addWidget(widgetType, label, name);
                this.getWidgetList().addItem(rootWidget);
                return labelWidget;
            }
        });
        this.calculateDiff = (payload) => {
            const snapshot = AppStudioSDK_1.AppStudioSDK.getHistoryManager().getSnapshots()[this.getId()];
            // const widgetsList = snapshot.widgetList as ASConfigObject;
            //needs to check with Thanh
            const previousPayload = {
                name: snapshot.name,
                screenName: snapshot.screenName,
                widgets: [],
                navigationType: snapshot.navigationType,
                firstScreen: snapshot.firstScreen,
                isLoginRequired: snapshot.isLoginRequired,
                dataMapping: snapshot.dataMapping,
                tabIcon: snapshot.tabIcon,
                screenParams: snapshot.screenParams,
                tabTitle: snapshot.tabTitle,
                groupName: snapshot.groupName,
                events: snapshot.events,
                metadata: snapshot.metadata,
                displayImage: snapshot.displayImage,
                type: snapshot.type,
            };
            const currentPayloadToJson = JSON.parse(payload);
            const diff = (0, fast_json_patch_1.compare)(previousPayload, currentPayloadToJson);
            return diff;
        };
        this.save = (templateName) => __awaiter(this, void 0, void 0, function* () {
            var _b, _c, _d, _e, _f, _g, _h, _j, _k;
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                if (this.id) {
                    const payload = this.getPayload();
                    const jsonDiff = this.calculateDiff(JSON.stringify(payload));
                    if (jsonDiff && jsonDiff.length > 0) {
                        yield client.callApi("PATCH", `/screens/${this.getId()}`, jsonDiff);
                    }
                    AppStudioSDK_1.AppStudioSDK.getHistoryManager().addSnapshot("", payload, this.getId());
                }
                else {
                    const appManager = AppStudioSDK_1.AppStudioSDK.getAppManager();
                    const currentApp = appManager ? appManager.getCurrentApp() : undefined;
                    const payload = this.getPayload();
                    if (currentApp) {
                        // If there is a current app -> We're creating a screen in the app
                        // -> If there is a template, we must init the screen base on the template returned data
                        // -> If there is NO template, we're creating a screen without any information
                        const appId = currentApp.getId();
                        const { data } = yield client.callApi("POST", `/apps/${appId}/screen`, Object.assign(Object.assign({}, payload), { templateName }));
                        this.setId((_c = (_b = data === null || data === void 0 ? void 0 : data.data) === null || _b === void 0 ? void 0 : _b.screen) === null || _c === void 0 ? void 0 : _c.id);
                        if (templateName) {
                            let templateScreen = new ASScreen((_e = (_d = data === null || data === void 0 ? void 0 : data.data) === null || _d === void 0 ? void 0 : _d.screen) === null || _e === void 0 ? void 0 : _e.name, (_g = (_f = data === null || data === void 0 ? void 0 : data.data) === null || _f === void 0 ? void 0 : _f.screen) === null || _g === void 0 ? void 0 : _g.type);
                            templateScreen = yield ASScreenLibrary_1.ASScreenLibrary.createASScreenFromDataSouce(templateScreen, (_h = data === null || data === void 0 ? void 0 : data.data) === null || _h === void 0 ? void 0 : _h.screen);
                            templateScreen.setDependencyGraph(AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph());
                            this.widgetList = templateScreen.widgetList;
                            this.screenParams = templateScreen.screenParams;
                            this.components = templateScreen.components;
                            this.dataMapping = templateScreen.dataMapping;
                            this.events = templateScreen.events;
                            this.options = templateScreen.options;
                            this.appHeader = templateScreen.appHeader;
                            this.testSuite = templateScreen.testSuite;
                            this.metadata = templateScreen.metadata;
                            this.displayImage = templateScreen.displayImage;
                        }
                        this.testSuite.setScreenId(this.getId());
                        this.testSuite.setDescription(`E2E tests for ${this.getName()}`);
                        //create snapshot
                        AppStudioSDK_1.AppStudioSDK.getHistoryManager().addSnapshot("", payload, this.getId());
                    }
                    else {
                        // If can't find current app -> We're creating a screen template
                        const { data } = yield client.callApi("POST", "/screens", payload);
                        this.setId((_k = (_j = data === null || data === void 0 ? void 0 : data.data) === null || _j === void 0 ? void 0 : _j.screen) === null || _k === void 0 ? void 0 : _k.id);
                        this.testSuite.setScreenId(this.getId());
                        this.testSuite.setDescription(`E2E tests for ${this.getName()}`);
                    }
                }
            }
            catch (e) {
                throw (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.SVE_SCR_ERR);
            }
        });
        this.setEvent = (eventType, handlerType, handler, eventId = "") => {
            const event = new ASEvent_1.ASEvent(eventType, handlerType, handler);
            event.addScreenRef(this);
            event.setParentRef(this);
            eventId && event.setId(eventId);
            this.events.addItem(event);
            this.getDependencyGraph().addEventReference(this.getId(), event, "direct");
            return event;
        };
        this.getEvents = () => {
            return Array.from(this.events);
        };
        this.removeEvent = (id) => {
            const event = this.events.getItemById(id);
            event && this.getDependencyGraph().removeEventConnectionNode(event);
            this.events.deleteItemById(id);
        };
        this.getPayload = () => {
            // const widgetsArr: ASWidget[] = Array.from(this.getWidgetList());
            const widgetListPayload = this.getWidgetList().getPayload();
            const payload = {
                name: this.name,
                screenName: this.name,
                widgets: widgetListPayload,
                navigationType: this.navigationType,
                firstScreen: this.firstScreen,
                isLoginRequired: this.isLoginRequired,
                dataMapping: this.dataMapping,
                tabIcon: this.tabIcon,
                screenParams: Array.from(this.screenParams).map((param) => ({
                    id: param.getId(),
                    name: param.getName(),
                    type: param.getDataType(),
                })),
                tabTitle: this.tabTitle,
                groupName: this.groupName,
                options: this.options,
                events: Array.from(this.events).map((event) => ({
                    id: event.getId(),
                    event: event.getEvent(),
                    eventHandlerType: event.getEventHandlerType(),
                    eventHandler: event.getEventHandlerId(),
                    dataMapping: event.getDataMapping(false),
                    errorMessage: event.getErrorMessage(),
                })),
                metadata: this.metadata,
                type: this.type,
                displayImage: this.displayImage,
            };
            return payload;
        };
        this.clearEvents = () => {
            this.events.clear();
        };
        this.getScreen = () => __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/screens/${this.getId()}/preview`);
                return data;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.PREVIEW_SCR_ERR);
            }
        });
        this.duplicate = () => __awaiter(this, void 0, void 0, function* () {
            const duplicatedScreenName = this.generateDuplicateScreenName();
            const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
            const payload = {
                screenName: duplicatedScreenName,
                screenCloneId: this.getId(),
            };
            try {
                const isScreenExist = currentApp
                    .getScreenList()
                    .isItemExist(duplicatedScreenName);
                if (isScreenExist) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.SCREEN_ALREADY_TAKEN.replace("${name}", duplicatedScreenName));
                }
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("POST", `/apps/${currentApp.getId()}/screen`, payload);
                const screenSrc = data.data.screen;
                if (!screenSrc) {
                    throw new Error("Screen data source should not be empty");
                }
                const result = new ASScreen(duplicatedScreenName);
                yield result.clone(screenSrc);
                currentApp.getScreenList().addItem(result);
                result.setDependencyGraph(AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph());
                result.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                    id: result.getId(),
                    type: "SCREEN",
                }));
                return result;
            }
            catch (e) {
                throw yield (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.DUPLICATE_SCR_ERR);
            }
        });
        this.clearCache = () => __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                yield client.callApi("POST", `/app-cache/clear-value?key=/screens/${this.getId()}`);
            }
            catch (e) {
                throw yield (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.CLEAR_CACHE);
            }
        });
        this.setAppHeader = (template) => __awaiter(this, void 0, void 0, function* () {
            try {
                const appHeader = AppStudioSDK_1.AppStudioSDK.getAppManager()
                    .getCurrentApp()
                    .getAppHeaderManager()
                    .clone(template);
                const payload = appHeader.getPayload();
                try {
                    const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                    yield client.callApi("POST", `app-bars`, Object.assign({ screenId: this.id }, payload));
                }
                catch (e) {
                    (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.APP_HEADER_CREATE_ERR);
                }
                this.appHeader = appHeader;
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SET_APP_HEADER_ERROR);
            }
        });
        this.getAppHeader = () => {
            return this.appHeader;
        };
        this.removeAppHeader = () => __awaiter(this, void 0, void 0, function* () {
            var _l;
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                yield client.callApi("DELETE", `app-bars/${(_l = this.appHeader) === null || _l === void 0 ? void 0 : _l.getId()}`);
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.REMOVE_APP_HEADER_ERR);
            }
            this.appHeader = null;
        });
        this.assignAppHeader = (header) => {
            this.appHeader = header;
        };
        this.getTestSuite = () => {
            return this.testSuite;
        };
        this.generateTestCaseDefinition = () => {
            this.testSuite = new ASTestSuite_1.ASTestSuite();
            this.testSuite.setScreenId(this.getId());
            this.testSuite.setDescription(`E2E tests for ${this.getName()}`);
            const generator = new ASScreenTestCaseGenerator_1.ASScreenTestCaseGenerator(this);
            generator.generateTestCaseDefinition();
        };
        this.getTestData = () => {
            const result = [];
            const testCases = this.testSuite.getTestCases();
            testCases.forEach((testCase) => {
                const allTestData = Array.from(testCase.getTestData()).map((testData) => testData);
                result.push({
                    screenId: this.getId(),
                    screenName: this.getScreenName(),
                    testCaseId: testCase.getId(),
                    testData: allTestData,
                });
            });
            return result;
        };
        this.asyncGenerateTestCaseDefinition = () => { };
        this.uploadTabIcon = (icon) => __awaiter(this, void 0, void 0, function* () {
            try {
                const formData = new FormData();
                formData.set("file", icon);
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("PUT", `/screens/${this.getId()}/tab-icon`, formData);
                const file = data.data.tabIcon;
                this.tabIcon = file;
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.APP_ICON_SET_ERR);
            }
        });
        this.getWidget = (widgetName) => {
            return this.getWidgetList().getItemByName(widgetName);
        };
        this.getScreenParam = (screenParamName) => {
            return this.screenParams.getItemByName(screenParamName);
        };
        this.setName(name);
        if (type) {
            this.setType(type);
        }
        this.setDefaults();
    }
    getMetadata() {
        return this.metadata;
    }
    setMetadata(attribute, value) {
        this.metadata[attribute] = value;
    }
    getType() {
        return this.type;
    }
    setType(type) {
        this.type = type;
    }
    getDisplayImage() {
        return this.displayImage;
    }
    setDisplayImage(displayImage) {
        this.displayImage = displayImage;
    }
    clone(screenDetail) {
        return __awaiter(this, void 0, void 0, function* () {
            this.setId(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.id);
            this.setNavigationType(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.navigationType);
            this.setFirstScreen(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.firstScreen);
            if (screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.groupName) {
                this.setGroupName(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.groupName);
            }
            if (screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.events) {
                for (const event of screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.events) {
                    ASUtils_1.ASUtils.createMissingInstances(event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler);
                    const eventInstance = this.setEvent(event === null || event === void 0 ? void 0 : event.event, event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler, event === null || event === void 0 ? void 0 : event.id);
                    eventInstance.setId(event === null || event === void 0 ? void 0 : event.id);
                }
            }
            const screenWidgets = screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.widgets;
            if (screenWidgets) {
                yield ASScreenLibrary_1.ASScreenLibrary.initializeWidgetTree(screenWidgets, this, true);
            }
        });
    }
    setTestSuite(value) {
        this.testSuite = value;
    }
    setWidgetList(value) {
        this.widgetList = value;
    }
    setComponents(value) {
        this.components = value;
    }
    generateDuplicateScreenName() {
        return `${this.getName()}_copy`;
    }
}
exports.ASScreen = ASScreen;
