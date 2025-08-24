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
exports.ASApp = void 0;
const ASScreen_1 = require("../ASScreen");
const ASAppConfig_1 = require("../ASAppConfig");
const ASScreenList_1 = require("../ASScreenList");
const ASSplashScreen_1 = require("../ASSplashScreen");
const ASObject_1 = require("../ASObject");
const ASWorkflowLibrary_1 = require("../workflow-objects/ASWorkflowLibrary");
const ASBranchList_1 = require("../ASBranchList");
const ASEnvironmentList_1 = require("../ASEnvironmentList");
const ASAppWorkflowList_1 = require("../ASAppWorkflowList");
const ASNotificationList_1 = require("../ASNotificationList");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ASBranch_1 = require("../ASBranch");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const ASTheme_1 = require("../ASTheme");
const ASThemeTypography_1 = require("../ASThemeTypography");
const ASAppImage_1 = require("../ASAppImage");
const ASHistoryManager_1 = require("./ASHistoryManager");
const fast_json_patch_1 = require("fast-json-patch");
const ASThemeManager_1 = require("./ASThemeManager");
const ASWorkflow_1 = require("../workflow-objects/ASWorkflow");
const ASAppWorkflow_1 = require("../ASAppWorkflow");
const ASNotification_1 = require("../ASNotification");
const ASAppManager_1 = require("./ASAppManager");
const ASUserJourneyList_1 = require("../ASUserJourneyList");
const enums_1 = require("./enums");
const ASVariableList_1 = require("../ASVariableList");
const ASUtils_1 = require("./ASUtils");
const ASThemeLibrary_1 = __importDefault(require("./ASThemeLibrary"));
const constants_1 = require("../assets/constants");
const uuid_1 = require("uuid");
const ASAppHeaderManager_1 = require("./ASAppHeaderManager");
const ASAppHeader_1 = require("../app-header/ASAppHeader");
const ASProperty_1 = require("../ASProperty");
const ASAppHeaderAction_1 = require("../app-header/ASAppHeaderAction");
const ASUserJourneyManager_1 = require("./ASUserJourneyManager");
const ASBottomTabNavigatorList_1 = require("../ASBottomTabNavigatorList");
const ASBottomTabNavigator_1 = require("../ASBottomTabNavigator");
const ASVariable_1 = require("../ASVariable");
const ASDependencyGraph_1 = require("../dependency-graph/ASDependencyGraph");
class ASApp extends ASObject_1.ASObject {
    constructor(name) {
        super();
        this.screens = new ASScreenList_1.ASScreenList();
        this.branchList = new ASBranchList_1.ASBranchList();
        this.environmentList = new ASEnvironmentList_1.ASEnvironmentList();
        this.workflows = new ASWorkflowLibrary_1.ASWorkflowLibrary();
        this.workflowMappings = new ASAppWorkflowList_1.ASAppWorkflowList();
        this.notifications = new ASNotificationList_1.ASNotificationList();
        this.isTemplateApp = false;
        this.appImages = [];
        this.variableList = new ASVariableList_1.ASVariableList();
        this.appInitializers = {
            [enums_1.ASLoadOnlyEnums.APP_CONFIG]: (appConfigJSON) => this.initializeAppConfig(appConfigJSON),
            [enums_1.ASLoadOnlyEnums.APP_IMAGES]: (appImages) => this.initializeAppImages(appImages),
            [enums_1.ASLoadOnlyEnums.ENVIRONMENTS]: (environments) => this.initializeEnvironmentList(environments),
            [enums_1.ASLoadOnlyEnums.NOTIFICATIONS]: (notifications) => this.initializeNotificationList(notifications),
            [enums_1.ASLoadOnlyEnums.SPLASH_SCREEN]: (splashScreen) => this.initializeSplashScreen(splashScreen),
            [enums_1.ASLoadOnlyEnums.VARIABLES]: (variables) => this.initializeVariableList(variables),
            [enums_1.ASLoadOnlyEnums.BOTTOM_TAB_NAVIGATORS]: (bottomTabNavigators) => this.initializeBottomTabNavigators(bottomTabNavigators),
            [enums_1.ASLoadOnlyEnums.BRANCHES]: () => { },
        };
        this.appHeaderManager = new ASAppHeaderManager_1.ASAppHeaderManager();
        this.bottomTabNavigatorList = new ASBottomTabNavigatorList_1.ASBottomTabNavigatorList();
        this.addVariable = (name, dataType, description) => __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const isExist = this.getVariableList().isItemExist(name);
                if (isExist) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.VAR_EXIST.replace("${variable}", name));
                }
                else {
                    const variable = new ASVariable_1.ASVariable(name, dataType, description);
                    const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                    const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
                    const payload = variable.getPayload();
                    const { data } = yield client.callApi("POST", `/apps/${currentApp.getId()}/variables`, payload);
                    variable.setId((_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a.id);
                    this.getVariableList().addItem(variable);
                    variable.setDependencyGraph(this.getDependencyGraph());
                    variable.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                        id: variable.getId(),
                        type: "VARIABLE",
                    }));
                    return variable;
                }
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.ADD_VAR_ERR);
            }
        });
        this.createDataMappingAndErrorInEventInstance = (eventInstance, dataMapping, errorMessage) => {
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
        };
        this.getSplashScreen = () => {
            return this.splashScreen;
        };
        this.createSplashScreen = (title) => {
            try {
                let spScreen = this.splashScreen;
                if (!title) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.SPLSH_SCR_TITLE_ERR);
                }
                if (typeof spScreen === undefined || spScreen === undefined) {
                    spScreen = new ASSplashScreen_1.ASSplashScreen();
                }
                else {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.SPLSH_SCR_ALRDY_DEFIND);
                }
                spScreen.setAppName(title);
                spScreen.setAppIconHeight(120);
                spScreen.setAppIconWidth(120);
                spScreen.setAppNameTextColor("#000000");
                spScreen.setAppNameTextSize(24);
                spScreen.setBackgroundColor("#ffffff");
                spScreen.setTimeOut(2000);
                const checkFirstScr = this.getScreenList().getFirstScreen();
                if (checkFirstScr) {
                    spScreen.setEventOnAppLoad("SCREEN", checkFirstScr.getName());
                }
                this.splashScreen = spScreen;
                return spScreen;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.CRT_SPLSH_SCR);
            }
        };
        this.getWorkflowMappingList = () => {
            return this.workflowMappings;
        };
        this.getNotificationList = () => {
            return this.notifications;
        };
        this.getLatestBuild = () => __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/apps/${this.getId()}/latest-build`);
                return data;
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.GET_LTST_BUILD_ERR);
            }
        });
        // public downloadAppDefinition = () => {
        //   const branchArr = Array.from(this.getBranchList());
        //   const envArr = Array.from(this.getEnvironmentList());
        //   const workflowMappingArr = Array.from(this.getWorkflowMappingList());
        //   const notificationArr = Array.from(this.getNotificationList());
        //   const screenArr = Array.from(this.getScreenList());
        //   const workflowArr = Array.from(this.getWorkflowList());
        //   const appObj = {
        //     ...this,
        //     splashScreen: this.getSplashScreen()
        //       ? {
        //           ...this.getSplashScreen(),
        //           eventOnAppLoad: this.getSplashScreen().getEventOnAppLoad()
        //             ? {
        //                 ...this.getSplashScreen().getEventOnAppLoad(),
        //                 eventHandler: this.getSplashScreen()
        //                   .getEventOnAppLoad()
        //                   .getEventHandlerName(),
        //               }
        //             : undefined,
        //         }
        //       : undefined,
        //     branchList: branchArr,
        //     environmentList: envArr,
        //     workflowMappings: workflowMappingArr.map((workflowMap) => ({
        //       id: workflowMap.getId(),
        //       name: workflowMap.getName(),
        //       lastUpdatedTime: workflowMap.getLastUpdatedTime(),
        //       lastSavedTime: workflowMap.getLastSavedTime(),
        //       state: workflowMap.getState(),
        //       workflow: workflowMap.getWorkflow().getName(),
        //       events: workflowMap.getEvents().map((event) => ({
        //         event: event.getEvent(),
        //         eventHandlerType: event.getEventHandlerType(),
        //         eventHandler: event.getEventHandlerName(),
        //         dataMapping: event.getDataMapping(),
        //         errorMessage: event.getErrorMessage(),
        //       })),
        //     })),
        //     screens: screenArr.map((screen) => ({
        //       ...screen,
        //       widgetList: screen.getWidgetList().getPayload(),
        //       events: screen.getEvents().map((event) => ({
        //         event: event.getEvent(),
        //         eventHandlerType: event.getEventHandlerType(),
        //         eventHandler: event.getEventHandlerName(),
        //         dataMapping: event.getDataMapping(),
        //         errorMessage: event.getErrorMessage(),
        //       })),
        //     })),
        //     workflows: workflowArr.map((workflow) => ({
        //       ...workflow,
        //       inputs: workflow.getInputs().map((input) => ({
        //         name: input.getName(),
        //         type: input.getType(),
        //         value: input.getValue(),
        //         xSchema: input.getXSchema(),
        //       })),
        //     })),
        //     notifications: notificationArr,
        //     userJourney: [],
        //   };
        //   const jsonStr = JSON.stringify(appObj, null, "\t");
        //   const fileName = `${this.getName()}-config.json`;
        //   const clientEnvironment = ASUtils.getClientEnvironment();
        //   if (clientEnvironment === ASClientEnvironmentEnum.REACT_JS) {
        //     // Browser environment
        //     const a = document.createElement("a") as HTMLAnchorElement;
        //     a.href = URL.createObjectURL(
        //       new Blob([jsonStr], { type: "application/json" })
        //     );
        //     a.download = fileName;
        //     a.click();
        //   } else if (clientEnvironment === ASClientEnvironmentEnum.NODE_JS) {
        //     // Node.js environment
        //     // eslint-disable-next-line @typescript-eslint/no-var-requires
        //     const fs = require("fs");
        //     // eslint-disable-next-line @typescript-eslint/no-var-requires
        //     const os = require("os");
        //     // eslint-disable-next-line @typescript-eslint/no-var-requires
        //     const path = require("path");
        //     const downloadsFolder = path.join(os.homedir(), "Downloads");
        //     const filePath = path.join(downloadsFolder, fileName);
        //     fs.writeFileSync(filePath, jsonStr, { encoding: "utf8" });
        //     console.log(`File saved to ${filePath}`);
        //   } else {
        //     console.error("Unknown environment");
        //   }
        // };
        this.downloadAppDefinition = () => {
            const branchArr = Array.from(this.getBranchList());
            const envArr = Array.from(this.getEnvironmentList());
            const workflowMappingArr = Array.from(this.getWorkflowMappingList());
            const notificationArr = Array.from(this.getNotificationList());
            const screenArr = Array.from(this.getScreenList());
            const workflowArr = Array.from(this.getWorkflowList());
            const appHeadersArr = Array.from(this.getAppHeaderManager());
            const bottomTabNavigatorsArr = Array.from(this.getBottomTabNavigators());
            const appObj = Object.assign(Object.assign({}, this), { appHeaderManager: appHeadersArr.map((header) => ({
                    id: header.getId(),
                    isEnabled: header.getIsEnabled(),
                    isDefault: header.getIsDefault(),
                    properties: Array.from(header.getProperties()),
                    backButton: {
                        isEnabled: header.getBackButton().getIsEnabled(),
                        icon: header.getBackButton().getIcon(),
                        color: header.getBackButton().getColor(),
                        size: header.getBackButton().getSize(),
                        isLargerBackButton: header.getBackButton().getIsLargerBackButton(),
                    },
                    template: header.getTemplate(),
                    title: {
                        title: header.getHeaderTitle().getTitle(),
                        alignment: header.getHeaderTitle().getAlignment(),
                        properties: header.getHeaderTitle().getProperties(),
                    },
                })), bottomTabNavigatorList: bottomTabNavigatorsArr.map((navBar) => ({
                    tabs: Array.from(navBar.getTabs()),
                    properties: Array.from(navBar.getAllProperties()),
                })), splashScreen: this.getSplashScreen()
                    ? Object.assign(Object.assign({}, this.getSplashScreen()), { eventOnAppLoad: this.getSplashScreen().getEventOnAppLoad()
                            ? Object.assign(Object.assign({}, this.getSplashScreen().getEventOnAppLoad()), { eventHandler: this.getSplashScreen()
                                    .getEventOnAppLoad()
                                    .getEventHandlerName() }) : undefined }) : undefined, branchList: branchArr, environmentList: envArr, workflowMappings: workflowMappingArr.map((workflowMap) => ({
                    id: workflowMap.getId(),
                    name: workflowMap.getName(),
                    lastUpdatedTime: workflowMap.getLastUpdatedTime(),
                    lastSavedTime: workflowMap.getLastSavedTime(),
                    state: workflowMap.getState(),
                    workflow: workflowMap.getWorkflow().getName(),
                    events: workflowMap.getEvents().map((event) => ({
                        event: event.getEvent(),
                        eventHandlerType: event.getEventHandlerType(),
                        eventHandler: event.getEventHandlerName(),
                        dataMapping: event.getDataMapping(),
                        errorMessage: event.getErrorMessage(),
                    })),
                })), screens: screenArr.map((screen) => {
                    var _a;
                    return (Object.assign(Object.assign({}, screen), { appHeader: (_a = screen.getAppHeader()) === null || _a === void 0 ? void 0 : _a.getPayload(), widgetList: screen.getWidgetList().getPayload(), events: screen.getEvents().map((event) => ({
                            event: event.getEvent(),
                            eventHandlerType: event.getEventHandlerType(),
                            eventHandler: event.getEventHandlerName(),
                            dataMapping: event.getDataMapping(),
                            errorMessage: event.getErrorMessage(),
                        })) }));
                }), workflows: workflowArr.map((workflow) => (Object.assign(Object.assign({}, workflow), { inputs: workflow.getInputs().map((input) => ({
                        name: input.getName(),
                        type: input.getType(),
                        value: input.getValue(),
                        xSchema: input.getXSchema(),
                    })) }))), notifications: notificationArr, userJourney: [] });
            const jsonStr = JSON.stringify(appObj, null, "\t");
            const fileName = `${this.getName()}-config.json`;
            const clientEnvironment = ASUtils_1.ASUtils.getClientEnvironment();
            if (clientEnvironment === enums_1.ASClientEnvironmentEnum.REACT_JS) {
                // Browser environment
                const a = document.createElement("a");
                a.href = URL.createObjectURL(new Blob([jsonStr], { type: "application/json" }));
                a.download = fileName;
                a.click();
            }
            else if (clientEnvironment === enums_1.ASClientEnvironmentEnum.NODE_JS) {
                // Node.js environment
                // eslint-disable-next-line @typescript-eslint/no-var-requires
                const fs = require("fs");
                // eslint-disable-next-line @typescript-eslint/no-var-requires
                const os = require("os");
                // eslint-disable-next-line @typescript-eslint/no-var-requires
                const path = require("path");
                const downloadsFolder = path.join(os.homedir(), "Downloads");
                const filePath = path.join(downloadsFolder, fileName);
                fs.writeFileSync(filePath, jsonStr, { encoding: "utf8" });
                console.log(`File saved to ${filePath}`);
            }
            else {
                console.error("Unknown environment");
            }
        };
        this.getPayload = () => {
            const envList = Array.from(this.getEnvironmentList());
            const splashScreenEvent = this.splashScreen && this.splashScreen.getEventOnAppLoad();
            const payload = Object.assign(Object.assign({ environments: envList, appConfig: this.getApplicationConfig() }, (this.splashScreen && {
                splashScreen: Object.assign(Object.assign({}, this.splashScreen), { eventOnAppLoad: {
                        event: splashScreenEvent.getEvent(),
                        eventHandlerType: splashScreenEvent.getEventHandlerType(),
                        eventHandler: splashScreenEvent.getEventHandlerId(),
                        dataMapping: splashScreenEvent.getDataMapping(false),
                        errorMessage: splashScreenEvent.getErrorMessage(),
                    } }),
            })), { description: this.description, version: this.version, includeAppHeader: this.appHeaderManager.getIncludeAppHeader(), bottomTabNavigators: Array.from(this.getBottomTabNavigators()).map((bottomTab) => ({
                    id: bottomTab.getId(),
                    name: bottomTab.getName(),
                    tabs: Array.from(bottomTab.getTabs()),
                    properties: Array.from(bottomTab.getAllProperties()),
                })) });
            return payload;
        };
        this.getAppUserJourneys = () => __awaiter(this, void 0, void 0, function* () {
            this.userJourney =
                yield ASUserJourneyManager_1.ASUserJourneyManager.getInstance().getAppUserJourney();
            return this.userJourney;
        });
        this.getUserJourneys = () => {
            return this.userJourney;
        };
        this.getPublicUserJourneys = (pageSize = "20", pageNumber = "1", sort = "name") => __awaiter(this, void 0, void 0, function* () {
            var _b, _c;
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/user-journey`, undefined, {
                    pageSize,
                    pageNumber,
                    sort,
                });
                return data;
            }
            catch (err) {
                if (((_b = err === null || err === void 0 ? void 0 : err.response) === null || _b === void 0 ? void 0 : _b.data) && Array.isArray((_c = err.response.data) === null || _c === void 0 ? void 0 : _c.errors)) {
                    throw err.response.data;
                }
                else {
                    throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.FETCH_PUBLIC_USER_JOURNEY_ERR);
                }
            }
        });
        this.delete = () => __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                yield client.callApi("DELETE", `/apps/${this.getId()}`);
                this.setId("");
                this.screens = new ASScreenList_1.ASScreenList();
                this.appConfig = new ASAppConfig_1.ASAppConfig();
                this.splashScreen = new ASSplashScreen_1.ASSplashScreen();
                this.branchList = new ASBranchList_1.ASBranchList();
                this.environmentList = new ASEnvironmentList_1.ASEnvironmentList();
                this.workflows = new ASWorkflowLibrary_1.ASWorkflowLibrary();
                this.workflowMappings = new ASAppWorkflowList_1.ASAppWorkflowList();
                this.notifications = new ASNotificationList_1.ASNotificationList();
                this.fileId = "";
                this.isTemplateApp = false;
                this.template = "";
                this.appImages = [];
                this.thumbnail = "";
                this.userJourney = new ASUserJourneyList_1.ASUserJourneyList();
                this.variableList = new ASVariableList_1.ASVariableList();
                AppStudioSDK_1.AppStudioSDK.setHistoryManager(new ASHistoryManager_1.ASHistoryManager());
                AppStudioSDK_1.AppStudioSDK.setAppManager(new ASAppManager_1.ASAppManager());
            }
            catch (e) {
                (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.APP_DELETE_ERR);
            }
        });
        this.pushCode = (form, buildId) => __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("POST", `/apps/${this.getId()}/builds/${buildId}/push-code`, form);
                return data;
            }
            catch (e) {
                (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.CODE_PUSH_ERR);
            }
        });
        this.getAppHeaderManager = () => {
            return this.appHeaderManager;
        };
        if (name) {
            this.name = name;
        }
        //set the memory reference to AppStudioSDK to access ASApp from anywhere from SDK
        //setting current app memory reference AppStudioSDK
        const asAppManager = new ASAppManager_1.ASAppManager();
        asAppManager.setCurrentApp(this);
        AppStudioSDK_1.AppStudioSDK.setAppManager(asAppManager);
        this.setDependencyGraph(new ASDependencyGraph_1.ASDependencyGraph());
    }
    loadApp(applicationId, loadOnly) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                AppStudioSDK_1.AppStudioSDK.setAppState(enums_1.ASStateTypes.INITIALIZED);
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const queryParams = loadOnly && loadOnly.length > 0
                    ? { fields: loadOnly.join(",") }
                    : undefined;
                const data = yield client.callApi("GET", `/apps/${applicationId}`, undefined, queryParams);
                const { id, description, lastSavedTime, lastUpdatedTime, name, version, applicationConfiguration, splashScreen, environments, notifications, appImages, thumbnail, variables, isTemplateApp, githubRepoId, githubRepoName, appBars, includeAppHeader, bottomTabNavigators, } = this.readAppConfig((_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a.data);
                const baseDetailsJSON = {
                    id,
                    name,
                    description,
                    lastSavedTime,
                    lastUpdatedTime,
                    version,
                    thumbnail,
                    isTemplateApp,
                    githubRepoId,
                    githubRepoName,
                };
                if (!loadOnly || loadOnly.length === 0) {
                    this.initializeBaseDetails(baseDetailsJSON);
                    this.initializeAppImages(appImages);
                    this.initializeAppConfig(applicationConfiguration);
                    this.initializeEnvironmentList(environments);
                    this.initializeSplashScreen(splashScreen);
                    this.initializeNotificationList(notifications);
                    this.initializeVariableList(variables);
                    this.initializeAppHeaderManager(appBars, includeAppHeader);
                    const systemAppHeaders = yield this.getSystemAppHeaders();
                    yield this.updateMissingAppHeaders(systemAppHeaders, includeAppHeader);
                    this.initializeBottomTabNavigators(bottomTabNavigators);
                    yield this.getAppUserJourneys();
                }
                else {
                    const loadOnlyMapping = {
                        appConfig: enums_1.ASLoadOnlyEnums.APP_CONFIG,
                        appImages: enums_1.ASLoadOnlyEnums.APP_IMAGES,
                        splashScreen: enums_1.ASLoadOnlyEnums.SPLASH_SCREEN,
                        environments: enums_1.ASLoadOnlyEnums.ENVIRONMENTS,
                        variableList: enums_1.ASLoadOnlyEnums.VARIABLES,
                        notifications: enums_1.ASLoadOnlyEnums.NOTIFICATIONS,
                        bottomTabNavigators: enums_1.ASLoadOnlyEnums.BOTTOM_TAB_NAVIGATORS,
                    };
                    for (const key of loadOnly) {
                        // Ensure base details are initialized for each call
                        this.initializeBaseDetails(baseDetailsJSON);
                        // Use the mapping to convert string keys to enum values
                        const enumKey = loadOnlyMapping[key];
                        if (!enumKey) {
                            throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_LOAD_ONLY.replace("${key}", key));
                        }
                        let data;
                        switch (enumKey) {
                            case enums_1.ASLoadOnlyEnums.APP_CONFIG:
                                data = applicationConfiguration;
                                break;
                            case enums_1.ASLoadOnlyEnums.APP_IMAGES:
                                data = appImages;
                                break;
                            case enums_1.ASLoadOnlyEnums.SPLASH_SCREEN:
                                data = splashScreen;
                                break;
                            case enums_1.ASLoadOnlyEnums.ENVIRONMENTS:
                                data = environments;
                                break;
                            case enums_1.ASLoadOnlyEnums.VARIABLES:
                                data = variables;
                                break;
                            case enums_1.ASLoadOnlyEnums.NOTIFICATIONS:
                                data = notifications;
                                break;
                            case enums_1.ASLoadOnlyEnums.BOTTOM_TAB_NAVIGATORS:
                                data = bottomTabNavigators;
                                break;
                            default:
                                data = null;
                        }
                        if (!data) {
                            throw new Error(ErrorConstants_1.ERROR_MESSAGES.DATA_UNDEFINED.replace("${key}", key));
                        }
                        const initializer = this.appInitializers[enumKey];
                        if (!initializer) {
                            throw new Error(ErrorConstants_1.ERROR_MESSAGES.INITIALIZER_UNDEFINED.replace("${key}", enumKey));
                        }
                        initializer(data);
                    }
                }
                this.createSnapshots();
                AppStudioSDK_1.AppStudioSDK.setAppState(enums_1.ASStateTypes.LOADED);
            }
            catch (error) {
                throw (0, ErrorHandler_1.throwError)(error, ErrorConstants_1.Error_Name.APP_LD_ERR);
            }
        });
    }
    initializeBottomTabNavigators(data) {
        for (const bottomTab of data || []) {
            const bottomTabNavigator = new ASBottomTabNavigator_1.ASBottomTabNavigator();
            bottomTabNavigator.setId(bottomTab === null || bottomTab === void 0 ? void 0 : bottomTab.id);
            bottomTabNavigator.setName(bottomTab === null || bottomTab === void 0 ? void 0 : bottomTab.name);
            for (const tab of bottomTab === null || bottomTab === void 0 ? void 0 : bottomTab.tabs) {
                bottomTabNavigator.addTabs(tab);
            }
            for (const prop of bottomTab === null || bottomTab === void 0 ? void 0 : bottomTab.properties) {
                const property = new ASProperty_1.ASProperty();
                property.setName(prop === null || prop === void 0 ? void 0 : prop.name);
                property.setValue(prop === null || prop === void 0 ? void 0 : prop.value);
                property.setValueList(prop === null || prop === void 0 ? void 0 : prop.valueList);
                property.setIsStyleProp(prop === null || prop === void 0 ? void 0 : prop.isStyleProp);
                property.setType(prop === null || prop === void 0 ? void 0 : prop.type);
                property.setStyleProp((prop === null || prop === void 0 ? void 0 : prop.stylePropName) || (prop === null || prop === void 0 ? void 0 : prop.styleProp));
                bottomTabNavigator.getAllProperties().addItem(property);
            }
            this.bottomTabNavigatorList.addItem(bottomTabNavigator);
        }
    }
    updateMissingAppHeaders(systemData, includeAppHeader) {
        return __awaiter(this, void 0, void 0, function* () {
            const appHeaders = [];
            let isAppHeadersUpdated = false;
            const existingTemplates = new Set(Array.from(this.appHeaderManager).map((item) => item.getTemplate()));
            systemData.forEach((item) => {
                if (!existingTemplates.has(item.template)) {
                    const newItem = Object.assign(Object.assign({}, item), { id: (0, uuid_1.v4)() });
                    appHeaders.push(newItem);
                    isAppHeadersUpdated = true;
                }
            });
            try {
                for (const appHeader of appHeaders) {
                    const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                    yield client.callApi("POST", `/app-bars`, Object.assign({ appId: this.id }, appHeader));
                }
                this.initializeAppHeaderManager(appHeaders, includeAppHeader);
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.UPDATE_APP_HEADERS_FILED);
            }
            return isAppHeadersUpdated;
        });
    }
    getSystemAppHeaders() {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const data = yield client.callApi("GET", `/app-bars`);
                return (_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a.data;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.APP_LD_ERR);
            }
        });
    }
    initializeAppHeaderManager(headerData, includeAppHeader) {
        for (const header of headerData) {
            if (!header.template) {
                return;
            }
            const appHeaderInstance = new ASAppHeader_1.ASAppHeader();
            appHeaderInstance.setId(header.id);
            appHeaderInstance.setIsEnabled(false);
            appHeaderInstance.setTemplate(header === null || header === void 0 ? void 0 : header.template);
            appHeaderInstance.setIsDefault(header === null || header === void 0 ? void 0 : header.isDefault);
            //initializing app header styles
            for (const prop of header.properties) {
                const property = new ASProperty_1.ASProperty();
                property.setName(prop === null || prop === void 0 ? void 0 : prop.name);
                property.setValue(prop === null || prop === void 0 ? void 0 : prop.value);
                property.setValueList(prop === null || prop === void 0 ? void 0 : prop.valueList);
                property.setIsStyleProp(prop === null || prop === void 0 ? void 0 : prop.isStyleProp);
                property.setType(prop === null || prop === void 0 ? void 0 : prop.type);
                property.setStyleProp((prop === null || prop === void 0 ? void 0 : prop.stylePropName) || (prop === null || prop === void 0 ? void 0 : prop.styleProp));
                appHeaderInstance.getProperties().addItem(property);
            }
            //initializing back button info
            const backButton = header.backButton;
            appHeaderInstance.getBackButton().setIsEnabled(backButton === null || backButton === void 0 ? void 0 : backButton.isEnabled);
            appHeaderInstance.getBackButton().setIcon(backButton === null || backButton === void 0 ? void 0 : backButton.icon);
            appHeaderInstance.getBackButton().setSize(backButton === null || backButton === void 0 ? void 0 : backButton.size);
            appHeaderInstance.getBackButton().setColor(backButton === null || backButton === void 0 ? void 0 : backButton.color);
            appHeaderInstance
                .getBackButton()
                .setIsLargerBackButton(backButton === null || backButton === void 0 ? void 0 : backButton.isLargerBackButton);
            //initializing app header info
            const headerTitle = header.headerTitle;
            appHeaderInstance.setHeaderTitle((headerTitle === null || headerTitle === void 0 ? void 0 : headerTitle.title) || "", headerTitle === null || headerTitle === void 0 ? void 0 : headerTitle.alignment);
            for (const prop of headerTitle === null || headerTitle === void 0 ? void 0 : headerTitle.properties) {
                const property = new ASProperty_1.ASProperty();
                property.setName(prop === null || prop === void 0 ? void 0 : prop.name);
                property.setValue(prop === null || prop === void 0 ? void 0 : prop.value);
                property.setValueList(prop === null || prop === void 0 ? void 0 : prop.valueList);
                property.setIsStyleProp(prop === null || prop === void 0 ? void 0 : prop.isStyleProp);
                property.setType(prop === null || prop === void 0 ? void 0 : prop.type);
                property.setStyleProp((prop === null || prop === void 0 ? void 0 : prop.stylePropName) || (prop === null || prop === void 0 ? void 0 : prop.styleProp));
                appHeaderInstance.getHeaderTitle().getProperties().addItem(property);
            }
            //initializing actions
            const actionItems = header.actions || [];
            for (const action of actionItems) {
                const actionInstance = new ASAppHeaderAction_1.ASAppHeaderAction();
                actionInstance.setId(action === null || action === void 0 ? void 0 : action.id);
                actionInstance.setAlignment(action === null || action === void 0 ? void 0 : action.alignment);
                actionInstance.setColor(action === null || action === void 0 ? void 0 : action.color);
                actionInstance.setIcon(action === null || action === void 0 ? void 0 : action.icon);
                actionInstance.setSize(action === null || action === void 0 ? void 0 : action.size);
                actionInstance.setParentRef(appHeaderInstance);
                for (const event of action.events) {
                    ASUtils_1.ASUtils.createMissingInstances(event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler);
                    const eventInstance = actionInstance.setEvent(event === null || event === void 0 ? void 0 : event.event, event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler);
                    eventInstance.setId(event === null || event === void 0 ? void 0 : event.id);
                    if (event === null || event === void 0 ? void 0 : event.dataMapping) {
                        for (const key in event === null || event === void 0 ? void 0 : event.dataMapping) {
                            if (event === null || event === void 0 ? void 0 : event.dataMapping.hasOwnProperty(key)) {
                                const valueObject = event === null || event === void 0 ? void 0 : event.dataMapping[key];
                                eventInstance.setDataMapping(key, valueObject === null || valueObject === void 0 ? void 0 : valueObject.value);
                            }
                        }
                    }
                }
                appHeaderInstance.getActions().addItem(actionInstance);
            }
            this.getAppHeaderManager().addItem(appHeaderInstance);
        }
        this.getAppHeaderManager().setIncludeAppHeader(includeAppHeader);
    }
    initializeBaseDetails(baseDetailsJSON) {
        const { isTemplateApp, githubRepoId, githubRepoName } = baseDetailsJSON;
        const properties = {
            id: this.setId,
            name: this.setName,
            description: this.setDescription,
            lastSavedTime: this.setLastSavedTime,
            lastUpdatedTime: this.setLastUpdatedTime,
            version: this.setVersion,
            thumbnail: this.setThumbnail,
        };
        for (const [key, setter] of Object.entries(properties)) {
            if (baseDetailsJSON[key]) {
                setter.call(this, baseDetailsJSON[key]);
            }
        }
        if (isTemplateApp) {
            this.setIsTemplateApp(isTemplateApp);
        }
        if (githubRepoId) {
            this.setGithubRepoId(githubRepoId);
        }
        if (githubRepoName) {
            this.setGithubRepoName(githubRepoName);
        }
    }
    initializeAppImages(appImagesJSON) {
        if (appImagesJSON) {
            // Sort with order field
            appImagesJSON.sort((a, b) => (a === null || a === void 0 ? void 0 : a.sortOrder) - (b === null || b === void 0 ? void 0 : b.sortOrder));
            for (const appImage of appImagesJSON) {
                const { imageUrl, sortOrder } = appImage;
                this.addImage(imageUrl, sortOrder);
            }
        }
    }
    initializeAppConfig(appConfigJSON) {
        const { projectName, appName, appId, appIcon, fonts, appTheme, isWithUnitTest, appStudioVersion, language, id, } = appConfigJSON;
        const appConfiguration = new ASAppConfig_1.ASAppConfig();
        appConfiguration.setProjectName(projectName);
        appConfiguration.setAppName(appName);
        appConfiguration.setAppId(appId);
        appConfiguration.setAppIcon(appIcon);
        appConfiguration.setFonts(fonts);
        appConfiguration.setEnableUnitTest(isWithUnitTest);
        appConfiguration.setAppStudioVersion(appStudioVersion);
        appConfiguration.setId(id);
        language === null || language === void 0 ? void 0 : language.forEach((lan) => appConfiguration.addLanguage(lan));
        this.setApplicationConfig(appConfiguration);
        this.getName() || this.setName(appName);
        this.initializeAppTheme(appTheme);
    }
    initializeAppTheme(appThemeJSON) {
        if (appThemeJSON) {
            const colorArr = appThemeJSON === null || appThemeJSON === void 0 ? void 0 : appThemeJSON.colors;
            const typographyObj = appThemeJSON === null || appThemeJSON === void 0 ? void 0 : appThemeJSON.typography;
            if (colorArr && typographyObj) {
                const theme = new ASTheme_1.ASTheme();
                theme.setName(appThemeJSON === null || appThemeJSON === void 0 ? void 0 : appThemeJSON.name);
                for (const color of colorArr) {
                    const themeColorInstance = theme.addColor(color === null || color === void 0 ? void 0 : color.term, color === null || color === void 0 ? void 0 : color.lightThemeColor, color === null || color === void 0 ? void 0 : color.darkThemeColor);
                    themeColorInstance.setIsSystemColor(color === null || color === void 0 ? void 0 : color.isSystemColor);
                }
                const typographyInstance = new ASThemeTypography_1.ASThemeTypography();
                typographyInstance.setPrimaryFont(typographyObj === null || typographyObj === void 0 ? void 0 : typographyObj.primaryFont);
                typographyInstance.setSecondaryFont(typographyObj === null || typographyObj === void 0 ? void 0 : typographyObj.secondaryFont);
                for (const textStyle of typographyObj.textStyles) {
                    typographyInstance.addTextStyle(textStyle === null || textStyle === void 0 ? void 0 : textStyle.name, (textStyle === null || textStyle === void 0 ? void 0 : textStyle.description) || "", textStyle === null || textStyle === void 0 ? void 0 : textStyle.fontSize, textStyle === null || textStyle === void 0 ? void 0 : textStyle.letterSpacing, textStyle === null || textStyle === void 0 ? void 0 : textStyle.italic, textStyle === null || textStyle === void 0 ? void 0 : textStyle.underline, textStyle === null || textStyle === void 0 ? void 0 : textStyle.fontWeight, textStyle === null || textStyle === void 0 ? void 0 : textStyle.color, textStyle === null || textStyle === void 0 ? void 0 : textStyle.fontFamily);
                }
                theme.setTypography(typographyInstance);
                if (this.getApplicationConfig()) {
                    this.getApplicationConfig().setTheme(theme);
                }
                else {
                    const appConfig = new ASAppConfig_1.ASAppConfig();
                    appConfig.setTheme(theme);
                    this.setApplicationConfig(appConfig);
                }
                // Create a new instance of ASThemeManager
                const asThemeManager = new ASThemeManager_1.ASThemeManager();
                // Set the theme using the provided theme object 'theme'
                asThemeManager.setTheme(theme);
                // Set the theme manager instance in the AppStudioSDK
                AppStudioSDK_1.AppStudioSDK.setThemeManager(asThemeManager);
            }
        }
    }
    initializeEnvironmentList(environmentListJSON) {
        for (const env of environmentListJSON) {
            const { id, environmentType, attribute, value } = env;
            const environmentInstance = this.environmentList.addEnvironment(environmentType, attribute, value);
            environmentInstance.setId(id);
        }
    }
    initializeSplashScreen(splashScreenJSON) {
        if (splashScreenJSON) {
            const { id, timeout, backgroundColor, appIconWidth, appIconHeight, appNameTextSize, appNameTextColor, appName, eventOnAppLoad, } = splashScreenJSON;
            const asSplashScreen = new ASSplashScreen_1.ASSplashScreen();
            asSplashScreen.setId(id);
            asSplashScreen.setTimeOut(timeout);
            asSplashScreen.setBackgroundColor(backgroundColor);
            asSplashScreen.setAppIconWidth(appIconWidth);
            asSplashScreen.setAppIconHeight(appIconHeight);
            asSplashScreen.setAppNameTextSize(appNameTextSize);
            asSplashScreen.setAppNameTextColor(appNameTextColor);
            asSplashScreen.setAppName(appName);
            ASUtils_1.ASUtils.createMissingInstances(eventOnAppLoad === null || eventOnAppLoad === void 0 ? void 0 : eventOnAppLoad.eventHandlerType, eventOnAppLoad === null || eventOnAppLoad === void 0 ? void 0 : eventOnAppLoad.eventHandler);
            asSplashScreen.setEventOnAppLoad(eventOnAppLoad === null || eventOnAppLoad === void 0 ? void 0 : eventOnAppLoad.eventHandlerType, eventOnAppLoad === null || eventOnAppLoad === void 0 ? void 0 : eventOnAppLoad.eventHandler);
            this.splashScreen = asSplashScreen;
        }
    }
    initializeNotificationList(notificationListJSON) {
        if (notificationListJSON) {
            for (const notification of notificationListJSON) {
                const { name, type, message, events, widget } = notification;
                const isItemExist = this.getNotificationList().isItemExist(name);
                const notificationInstance = isItemExist
                    ? this.getNotificationList().getItemByName(name)
                    : new ASNotification_1.ASNotification(name, type, message);
                notificationInstance.setWidget(widget);
                if (isItemExist) {
                    notificationInstance.setType(type);
                    notificationInstance.setMessage(message);
                }
                if (events) {
                    for (const eventObj of events) {
                        const { event, eventHandlerType, eventHandler, errorMessage, dataMapping, } = eventObj;
                        ASUtils_1.ASUtils.createMissingInstances(eventHandlerType, eventHandler);
                        const eventInstance = notificationInstance.setEvent(event, eventHandlerType, eventHandler);
                        this.createDataMappingAndErrorInEventInstance(eventInstance, dataMapping, errorMessage);
                    }
                }
                notificationInstance.setState(enums_1.ASStateTypes.LOADED);
                if (!isItemExist) {
                    this.getNotificationList().addItem(notificationInstance);
                }
            }
        }
    }
    initializeVariableList(variableListJSON) {
        if (variableListJSON) {
            for (const variable of variableListJSON) {
                const variableInstance = new ASVariable_1.ASVariable(variable.name, variable.dataType, variable.description);
                variableInstance.setId(variable === null || variable === void 0 ? void 0 : variable.id);
                variableInstance.setDefaultValue(variable === null || variable === void 0 ? void 0 : variable.defaultValue);
                variableInstance.setLastUpdatedTime(variable === null || variable === void 0 ? void 0 : variable.lastUpdatedTime);
                variableInstance.setLastSavedTime(variable === null || variable === void 0 ? void 0 : variable.createdAt);
                this.getVariableList().addItem(variableInstance);
                variableInstance.setDependencyGraph(this.getDependencyGraph());
                variableInstance.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                    id: variableInstance.getId(),
                    type: "VARIABLE",
                }));
            }
        }
    }
    initializeWorkflowMapping(workflowMappings) {
        return __awaiter(this, void 0, void 0, function* () {
            //initialize workflow mapping list
            if (workflowMappings) {
                for (const workflowMap of workflowMappings) {
                    const { appWorkflowId, name, events, workflowId } = workflowMap;
                    const isAppWorkflowExist = this.getWorkflowMappingList().isItemExist(workflowId);
                    const workflow = new ASWorkflow_1.ASWorkflow();
                    yield workflow.fetchWorkflow(workflowId);
                    //create ASAppWorkflow instance
                    const appWorkflowInstance = isAppWorkflowExist
                        ? this.getWorkflowMappingList().getItemById(workflowId)
                        : new ASAppWorkflow_1.ASAppWorkflow();
                    appWorkflowInstance.setState(enums_1.ASStateTypes.INITIALIZED);
                    appWorkflowInstance.setId(appWorkflowId || "");
                    appWorkflowInstance.setName(name);
                    appWorkflowInstance.setWorkflow(workflow);
                    appWorkflowInstance.setDependencyGraph(this.getDependencyGraph());
                    appWorkflowInstance.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                        id: appWorkflowInstance.getId(),
                        type: "WORKFLOW",
                    }));
                    //initialize events in ASAppWorkflow
                    if (events) {
                        for (const eventObj of events) {
                            const { event, eventHandlerType, eventHandler, errorMessage, dataMapping, id, } = eventObj;
                            ASUtils_1.ASUtils.createMissingInstances(eventHandlerType, eventHandler);
                            const eventInstance = appWorkflowInstance.setEvent(event, eventHandlerType, eventHandler, id);
                            this.createDataMappingAndErrorInEventInstance(eventInstance, dataMapping, errorMessage);
                        }
                    }
                    appWorkflowInstance.setState(enums_1.ASStateTypes.LOADED);
                    if (!isAppWorkflowExist) {
                        this.getWorkflowMappingList().addItem(appWorkflowInstance);
                    }
                }
            }
        });
    }
    createSnapshots() {
        const currentHistoryManger = AppStudioSDK_1.AppStudioSDK.getHistoryManager();
        const historyManager = currentHistoryManger
            ? currentHistoryManger
            : new ASHistoryManager_1.ASHistoryManager();
        const envList = Array.from(this.getEnvironmentList());
        const bottomTabNavigators = Array.from(this.getBottomTabNavigators()).map((bottomTab) => ({
            id: bottomTab.getId(),
            name: bottomTab.getName(),
            tabs: Array.from(bottomTab.getTabs()),
            properties: Array.from(bottomTab.getAllProperties()),
        }));
        historyManager.addSnapshot("ASEnvironmentList", envList);
        historyManager.addSnapshot("ASAppConfig", this.getApplicationConfig());
        historyManager.addSnapshot("includeAppHeader", this.getAppHeaderManager().getIncludeAppHeader());
        if (this.getSplashScreen()) {
            historyManager.addSnapshot("ASSplashScreen", this.getSplashScreen());
        }
        if (this.getDescription()) {
            historyManager.addSnapshot("description", this.getDescription());
        }
        if (this.getVersion()) {
            historyManager.addSnapshot("version", this.getVersion());
        }
        if (!currentHistoryManger) {
            AppStudioSDK_1.AppStudioSDK.setHistoryManager(historyManager);
        }
        historyManager.addSnapshot("bottomTabNavigators", bottomTabNavigators);
    }
    readAppConfig(appDef) {
        // Get properties from appDef
        const id = appDef === null || appDef === void 0 ? void 0 : appDef.id;
        const version = appDef === null || appDef === void 0 ? void 0 : appDef.version;
        const createdAt = appDef === null || appDef === void 0 ? void 0 : appDef.createdAt;
        const lastUpdatedTime = appDef === null || appDef === void 0 ? void 0 : appDef.lastUpdatedTime;
        const lastSavedTime = appDef === null || appDef === void 0 ? void 0 : appDef.lastSavedTime;
        const name = appDef === null || appDef === void 0 ? void 0 : appDef.name;
        const description = appDef === null || appDef === void 0 ? void 0 : appDef.description;
        const applicationConfiguration = appDef === null || appDef === void 0 ? void 0 : appDef.appConfig;
        const environments = appDef === null || appDef === void 0 ? void 0 : appDef.environments;
        const splashScreen = appDef === null || appDef === void 0 ? void 0 : appDef.splashScreen;
        const workflowMappings = appDef === null || appDef === void 0 ? void 0 : appDef.workflowMappings;
        const notifications = appDef === null || appDef === void 0 ? void 0 : appDef.notifications;
        const appImages = appDef === null || appDef === void 0 ? void 0 : appDef.appImages;
        const thumbnail = appDef === null || appDef === void 0 ? void 0 : appDef.thumbnail;
        const variables = appDef === null || appDef === void 0 ? void 0 : appDef.variableList;
        const isTemplateApp = appDef === null || appDef === void 0 ? void 0 : appDef.isTemplateApp;
        const githubRepoId = appDef === null || appDef === void 0 ? void 0 : appDef.githubRepoId;
        const githubRepoName = appDef === null || appDef === void 0 ? void 0 : appDef.githubRepoName;
        const appBars = appDef === null || appDef === void 0 ? void 0 : appDef.appbars;
        const includeAppHeader = appDef === null || appDef === void 0 ? void 0 : appDef.includeAppHeader;
        const bottomTabNavigators = appDef === null || appDef === void 0 ? void 0 : appDef.bottomTabNavigators;
        return {
            id,
            version,
            createdAt,
            lastUpdatedTime,
            lastSavedTime,
            name,
            description,
            applicationConfiguration,
            environments,
            splashScreen,
            workflowMappings,
            notifications,
            appImages,
            thumbnail,
            variables,
            isTemplateApp,
            githubRepoId,
            githubRepoName,
            appBars,
            includeAppHeader,
            bottomTabNavigators,
        };
    }
    getProjectDirectories(filePath) {
        try {
            const fullPath = filePath;
            const lastIndex = fullPath.lastIndexOf("/");
            const rootPath = fullPath.substring(0, lastIndex);
            const projectPath = `${rootPath}/${this.appConfig.getAppName()}`;
            return { projectPath, rootPath };
        }
        catch (error) {
            throw error;
        }
    }
    setIsTemplateApp(isTemplateApp) {
        this.isTemplateApp = isTemplateApp;
    }
    getIsTemplateApp() {
        return this.isTemplateApp;
    }
    getFileId() {
        return this.fileId;
    }
    setFileId(fileId) {
        this.fileId = fileId;
    }
    getGithubRepoId() {
        return this.githubRepoId;
    }
    setGithubRepoId(gitHubRepoId) {
        return (this.githubRepoId = gitHubRepoId);
    }
    getGithubRepoName() {
        return this.githubRepoName;
    }
    setGithubRepoName(gitHubRepoName) {
        return (this.githubRepoName = gitHubRepoName);
    }
    setTemplate(template) {
        this.template = template;
    }
    getTemplate() {
        return this.template;
    }
    getApplicationConfig() {
        return this.appConfig;
    }
    setApplicationConfig(applicationConfig) {
        this.appConfig = applicationConfig;
    }
    getBranchList() {
        return this.branchList;
    }
    getEnvironmentList() {
        return this.environmentList;
    }
    getImages() {
        return this.appImages;
    }
    getVariableList() {
        return this.variableList;
    }
    addImage(imageUrl, sortOrder) {
        const image = new ASAppImage_1.ASAppImage();
        image.setImageUrl(imageUrl);
        image.setOrder(sortOrder);
        this.appImages.push(image);
    }
    getThumbnail() {
        return this.thumbnail;
    }
    setThumbnail(value) {
        this.thumbnail = value;
    }
    calculateDiff(payload) {
        const snapshot = AppStudioSDK_1.AppStudioSDK.getHistoryManager().getSnapshots();
        const previousPayload = Object.assign(Object.assign({ environments: snapshot["ASEnvironmentList"], appConfig: snapshot["ASAppConfig"] }, (this.splashScreen && { splashScreen: snapshot["ASSplashScreen"] })), { description: snapshot["description"], version: snapshot["version"], includeAppHeader: snapshot["includeAppHeader"], bottomTabNavigators: snapshot["bottomTabNavigators"] });
        const currentPayloadToJson = JSON.parse(payload);
        const diff = (0, fast_json_patch_1.compare)(previousPayload, currentPayloadToJson);
        return diff;
    }
    save() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const payload = this.getPayload();
                const jsonDiff = this.calculateDiff(JSON.stringify(payload));
                if (jsonDiff && jsonDiff.length > 0) {
                    const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                    const { data } = yield client.callApi("PATCH", `/apps/${this.id}`, jsonDiff);
                    const splashScreenData = data === null || data === void 0 ? void 0 : data.splashScreen;
                    if (this.splashScreen &&
                        !this.splashScreen.getId() &&
                        splashScreenData) {
                        this.splashScreen.setId(splashScreenData === null || splashScreenData === void 0 ? void 0 : splashScreenData.id);
                    }
                    this.createSnapshots();
                }
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.APP_SAVE_ERR);
            }
        });
    }
    createApp(appName, template = constants_1.DEFAULT_THEME, themeId, designImport) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield ASThemeLibrary_1.default.fetchThemeData();
                if (themeId) {
                    const isThemeIdExist = ASThemeLibrary_1.default.isItemExist(themeId);
                    if (!isThemeIdExist) {
                        throw new Error(ErrorConstants_1.ERROR_MESSAGES.THEME_ID_NOT_EXIST);
                    }
                }
                this.setName(appName);
                const payload = Object.assign(Object.assign(Object.assign({ appName: appName }, (template ? { appClonedId: template } : {})), (themeId ? { themeId: themeId } : {})), (designImport ? { designImport } : {}));
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("POST", `/apps`, payload);
                if (!template) {
                    this.setId((_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a.id);
                    this.setLastSavedTime((_b = data === null || data === void 0 ? void 0 : data.data) === null || _b === void 0 ? void 0 : _b.createdAt);
                    this.setLastUpdatedTime((_c = data === null || data === void 0 ? void 0 : data.data) === null || _c === void 0 ? void 0 : _c.lastUpdatedTime);
                    const applicationConf = new ASAppConfig_1.ASAppConfig();
                    applicationConf.setAppName(appName);
                    applicationConf.setProjectName((_e = (_d = data === null || data === void 0 ? void 0 : data.data) === null || _d === void 0 ? void 0 : _d.appConfig) === null || _e === void 0 ? void 0 : _e.projectName);
                    applicationConf.setAppId((_g = (_f = data === null || data === void 0 ? void 0 : data.data) === null || _f === void 0 ? void 0 : _f.appConfig) === null || _g === void 0 ? void 0 : _g.appId);
                    applicationConf.setId((_j = (_h = data === null || data === void 0 ? void 0 : data.data) === null || _h === void 0 ? void 0 : _h.appConfig) === null || _j === void 0 ? void 0 : _j.id);
                    this.appConfig = applicationConf;
                    if (themeId) {
                        const themeName = (_k = ASThemeLibrary_1.default.getItemById(themeId)) === null || _k === void 0 ? void 0 : _k.getName();
                        if (themeName) {
                            yield this.setTheme(themeName);
                        }
                    }
                    const systemAppHeaders = yield this.getSystemAppHeaders();
                    yield this.updateMissingAppHeaders(systemAppHeaders, false);
                    this.createSnapshots();
                    //in here we are creating our default bottomTabNavigator
                    yield this.getBottomTabNavigators().addBottomTabNavigator("default", "minimalist");
                    yield this.save();
                }
                else {
                    this.setTemplate(template);
                    yield this.loadApp((_l = data === null || data === void 0 ? void 0 : data.data) === null || _l === void 0 ? void 0 : _l.id);
                }
            }
            catch (e) {
                throw (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.CRT_PRJCT_ERR);
            }
        });
    }
    generateScreenName() {
        const newScreenPrefix = "NewScreen";
        const screenList = Array.from(this.getScreenList());
        const matched = screenList
            .map((screen) => screen.getName())
            .filter((name) => name.startsWith(newScreenPrefix))
            .map((name) => {
            const match = name.match(new RegExp(`^${newScreenPrefix}(\\d+)$`));
            return match ? parseInt(match[1], 10) : null;
        })
            .filter((num) => num !== null);
        if (matched.length === 0) {
            return `${newScreenPrefix}01`;
        }
        const maxNum = Math.max(...matched);
        return `${newScreenPrefix}${ASUtils_1.ASUtils.formatTwoDigitsNumber(maxNum + 1)}`;
    }
    addScreen(name, title, isLoginRequired = false, templateName) {
        return __awaiter(this, void 0, void 0, function* () {
            const screenName = name !== null && name !== void 0 ? name : this.generateScreenName();
            try {
                const isScreenExist = this.getScreenList().isItemExist(screenName);
                if (isScreenExist) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.SCREEN_ALREADY_TAKEN.replace("${name}", screenName));
                }
                else {
                    const screen = new ASScreen_1.ASScreen(screenName);
                    screen.setIsLoginRequired(isLoginRequired);
                    if (title) {
                        yield screen.addWidget("ASText", title);
                    }
                    templateName ? yield screen.save(templateName) : yield screen.save();
                    if (this.getAppHeaderManager().getIncludeAppHeader()) {
                        const findDefault = Array.from(this.getAppHeaderManager()).find((header) => header.getIsDefault());
                        if (findDefault) {
                            yield screen.setAppHeader(findDefault.getTemplate());
                        }
                    }
                    screen.setDependencyGraph(this.getDependencyGraph());
                    this.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                        id: screen.getId(),
                        type: "SCREEN",
                    }));
                    this.getScreenList().addItem(screen);
                    return screen;
                }
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.ADD_SCR_ERR);
            }
        });
    }
    addBranch(branchName, isFunction, functionName, expressions) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Check for duplicate branch name
                const existingBranch = this.getBranchList().getItemByName(branchName);
                if (existingBranch) {
                    (0, ErrorHandler_1.throwError)(new Error(`Branch name '${branchName}' already exists. Please use a unique branch name.`), ErrorConstants_1.Error_Name.ADD_BRNCH_ERR);
                }
                if (isFunction) {
                    (0, ErrorHandler_1.throwError)(new Error(` The requested function "isFunction" implementation is not available.`), ErrorConstants_1.Error_Name.ADD_BRNCH_ERR);
                }
                const aBranch = new ASBranch_1.ASBranch();
                aBranch.setName(branchName);
                aBranch.setIsFunction(isFunction);
                if (isFunction) {
                    aBranch.setFunctionName(functionName || "");
                }
                if (expressions && (expressions === null || expressions === void 0 ? void 0 : expressions.length) > 0) {
                    let dataMapping = null;
                    for (const exp of expressions) {
                        ASUtils_1.ASUtils.createMissingInstances(exp.getAction().getType(), exp.getAction().getValue());
                        const actionInstance = aBranch.addExpression(exp.getStatement(), exp.getAction().getType(), exp.getAction().getValue());
                        dataMapping = exp.getAction().getDataMapping();
                        for (const mapKey in dataMapping) {
                            if (dataMapping.hasOwnProperty(mapKey)) {
                                actionInstance.setDataMapping(mapKey, dataMapping[mapKey].toString());
                            }
                        }
                    }
                }
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
                const payload = aBranch.getPayload();
                const { data } = yield client.callApi("POST", `/apps/${currentApp.getId()}/branches`, payload);
                const branchId = (_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a.id;
                aBranch.setId(branchId);
                const branch = this.branchList.addItem(aBranch);
                branch.setDependencyGraph(this.getDependencyGraph());
                branch.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                    id: branch.getId(),
                    type: "BRANCH",
                }));
                return branch;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.ADD_BRNCH_ERR);
            }
        });
    }
    getScreenList() {
        return this.screens;
    }
    getWorkflowList() {
        return this.workflows;
    }
    build() {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const checkFirstScreen = this.getScreenList().getFirstScreen();
                if (!checkFirstScreen) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.CHK_FIRST_SCREEN);
                }
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("POST", `/apps/${this.getId()}/generate`);
                this.setFileId((_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a.fileId);
                return this.getFileId();
            }
            catch (error) {
                throw (0, ErrorHandler_1.throwError)(error, ErrorConstants_1.Error_Name.APP_BLD_ERR);
            }
        });
    }
    fetchPreview(fileId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/apps/${this.getId()}/files/${fileId ? fileId : this.getFileId()}`);
                return data;
            }
            catch (error) {
                throw (0, ErrorHandler_1.throwError)(error, ErrorConstants_1.Error_Name.APP_PRV_ERR);
            }
        });
    }
    useWorkflow(name, workflow, version) {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (this.getWorkflowMappingList().isItemExist(name)) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.DPLCTE_WRKFL_MP_NAME.replace("${name}", name));
                }
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("POST", `/apps/${this.id}/workflows`, { name, workflow, version });
                const workflowId = (_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a.workflowId;
                const id = (_b = data === null || data === void 0 ? void 0 : data.data) === null || _b === void 0 ? void 0 : _b.appWorkflowId;
                const workflowDetails = new ASWorkflow_1.ASWorkflow();
                yield workflowDetails.fetchWorkflow(workflowId);
                const appWorkflow = new ASAppWorkflow_1.ASAppWorkflow();
                appWorkflow.setId(id);
                appWorkflow.setName(name);
                appWorkflow.setWorkflow(workflowDetails);
                appWorkflow.setState(enums_1.ASStateTypes.LOADED);
                this.getWorkflowMappingList().addItem(appWorkflow);
                appWorkflow.setDependencyGraph(this.getDependencyGraph());
                appWorkflow.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                    id: appWorkflow.getId(),
                    type: "WORKFLOW",
                }));
                return appWorkflow;
            }
            catch (e) {
                throw (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.WRKFL_ATC_ERR);
            }
        });
    }
    deepCopyWithoutInstances(obj) {
        if (obj === null || typeof obj !== "object") {
            return obj; // Return the value if obj is not an object
        }
        // If it's an array, recursively copy each element
        if (Array.isArray(obj)) {
            return obj.map(this.deepCopyWithoutInstances);
        }
        // If it's an object (but not an instance of a class), recursively copy each property
        if (obj.constructor === Object) {
            const copy = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    copy[key] = this.deepCopyWithoutInstances(obj[key]);
                }
            }
            return copy;
        }
        // If it's an instance of a class, just return it without copying
        return obj;
    }
    setTheme(themeName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield ASThemeLibrary_1.default.fetchThemeData();
                const findTheme = ASThemeLibrary_1.default.getItemByName(themeName);
                if (!findTheme) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.THM_NT_FND);
                }
                const copyTheme = Object.assign(Object.assign({}, findTheme), { id: "" });
                this.getApplicationConfig().setTheme(Object.assign(copyTheme));
                // Create a new instance of ASThemeManager
                const themeManager = new ASThemeManager_1.ASThemeManager();
                // Set the theme using the provided theme object 'copyTheme'
                themeManager.setTheme(Object.assign(copyTheme));
                // Set the theme manager instance in the AppStudioSDK
                AppStudioSDK_1.AppStudioSDK.setThemeManager(themeManager);
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.THM_SET_ERR);
            }
        });
    }
    addUserJourney(userJourneyName, invokeBy) {
        return __awaiter(this, void 0, void 0, function* () {
            const res = yield ASUserJourneyManager_1.ASUserJourneyManager.getInstance().addAppUserJourney(userJourneyName, invokeBy);
            if (res) {
                const { data } = (res === null || res === void 0 ? void 0 : res.data) || {};
                const { screens, branches, workflowMapping } = data || {};
                // Fetch new User Journey
                yield this.getAppUserJourneys();
                // Fetch new screens
                // await this.screens.fetchScreenByIds(screens || []);
                yield this.screens.fetchScreenByIds(screens);
                const workflowIds = workflowMapping.map((item) => {
                    return { id: item.workflowId };
                });
                // Fetch new workflows
                yield this.workflows.fetchWorkflowByIds(workflowIds || []);
                // Add new branches
                Array.isArray(branches) &&
                    branches.forEach((_branch) => {
                        this.branchList.addItem(_branch);
                    });
                yield this.initializeWorkflowMapping(workflowMapping);
            }
            // TODO: Temperaly return asApp
            return this;
        });
    }
    getAppHeaderPayload() {
        const appHeader = Array.from(this.appHeaderManager).map((appHeader) => ({
            id: appHeader.getId(),
            properties: Array.from(appHeader.getProperties()),
            backButton: {
                isEnabled: appHeader.getBackButton().getIsEnabled(),
                icon: appHeader.getBackButton().getIcon(),
                color: appHeader.getBackButton().getColor(),
                size: appHeader.getBackButton().getSize(),
                isLargerBackButton: appHeader.getBackButton().getIsLargerBackButton(),
            },
            actions: Array.from(appHeader.getActions()).map((action) => ({
                icon: action.getIcon(),
                size: action.getSize(),
                color: action.getColor(),
                alignment: action.getAlignment(),
                events: Array.from(action.getEvents()).map((event) => ({
                    id: event.getId(),
                    event: event.getEvent(),
                    eventHandlerType: event.getEventHandlerType(),
                    eventHandler: event.getEventHandlerName(),
                    dataMapping: event.getDataMapping(false),
                    errorMessage: event.getErrorMessage(),
                })),
            })),
            template: appHeader.getTemplate(),
            headerTitle: {
                title: appHeader.getHeaderTitle().getTitle(),
                alignment: appHeader.getHeaderTitle().getAlignment(),
                properties: Array.from(appHeader.getHeaderTitle().getProperties()),
            },
            isDefault: appHeader.getIsDefault(),
        }));
        return appHeader;
    }
    getTestCaseById(id) {
        const testCases = Array.from(this.getScreenList())
            .map((screen) => screen.getTestSuite())
            .map((suite) => suite.getTestCaseById(id))
            .filter((testCase) => testCase !== undefined);
        return testCases === null || testCases === void 0 ? void 0 : testCases[0];
    }
    getTestSuites() {
        const testSuites = [];
        const screens = Array.from(this.getScreenList()).map((s) => s);
        for (const screen of screens) {
            testSuites.push(screen.getTestSuite());
        }
        return testSuites;
    }
    executeTestSuites() {
        //needs to execute all test suites under each screen. needs a endpoint to do this
    }
    generateTestDefinition() {
        return __awaiter(this, void 0, void 0, function* () {
            const screens = Array.from(this.getScreenList());
            for (const screen of screens) {
                screen.generateTestCaseDefinition();
            }
            for (const screen of screens) {
                screen.getTestSuite().setUpPreconditions();
                yield screen.getTestSuite().save();
            }
        });
    }
    getTestData() {
        const data = [];
        const screens = Array.from(this.getScreenList());
        for (const screen of screens) {
            const testData = screen.getTestData();
            data.push(...testData);
        }
        return data;
    }
    getBottomTabNavigators() {
        return this.bottomTabNavigatorList;
    }
    getBottomTabNavigator(name) {
        return this.getBottomTabNavigators().getItemByName(name);
    }
    getScreen(name) {
        return this.getScreenList().getItemByName(name);
    }
    getWorkflow(name) {
        return this.getWorkflowMappingList().getItemByName(name);
    }
    getBranch(name) {
        return this.getBranchList().getItemByName(name);
    }
    getVariable(name) {
        return this.getVariableList().getItemByName(name);
    }
}
exports.ASApp = ASApp;
