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
exports.ASScreenList = void 0;
const ASAppHeader_1 = require("./app-header/ASAppHeader");
const ASAppHeaderAction_1 = require("./app-header/ASAppHeaderAction");
const ASObjectList_1 = require("./ASObjectList");
const ASProperty_1 = require("./ASProperty");
const ASScreen_1 = require("./ASScreen");
const ASScreenParameter_1 = require("./ASScreenParameter");
const constants_1 = require("./assets/constants");
const ASWidgetFactory_1 = require("./ASWidgetFactory");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ASDependencyGraph_1 = require("./dependency-graph/ASDependencyGraph");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
const ASUtils_1 = require("./main/ASUtils");
const enums_1 = require("./main/enums");
const ASTestCase_1 = require("./test-suite/ASTestCase");
const ASTestStep_1 = require("./test-suite/ASTestStep");
class ASScreenList extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.pageNumber = 0;
        this.summaryPageNumber = 0;
        this.getScreensByNavigationType = (navigationType) => {
            // const screens = this.filterItems("getNavigationType", navigationType);
            const screens = this.getItems().filter((item) => item.getNavigationType() === navigationType);
            return screens;
        };
        this.getScreenGroupNameList = () => {
            const groupNameList = [];
            for (const scr of this.getItems()) {
                if (!groupNameList.includes(scr.getGroupName()) && scr.getGroupName()) {
                    groupNameList.push(scr.getGroupName());
                }
            }
            return groupNameList;
        };
        this.getScreensByGroup = (tabGroup) => {
            return this.getItems().filter((item) => item.getGroupName() === tabGroup);
        };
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
        this.fetchNextScreens = (summary = false, pageSize, sort, screenIds) => __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                const appId = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getId();
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const endpoint = summary
                    ? `/apps/${appId}/screens/-/summaries`
                    : `/apps/${appId}/screens`;
                let queryString = pageSize ? `pageSize=${pageSize}` : "";
                queryString += `&pageNumber=${screenIds
                    ? 1
                    : summary
                        ? this.incrementSummaryPageNumber()
                        : this.incrementPageNumber()}`;
                queryString += sort ? `&sort=${sort}` : "";
                queryString += Array.isArray(screenIds)
                    ? `&screenIds=${screenIds
                        .map((screen_id) => {
                        return screen_id.id;
                    })
                        .join(",")}`
                    : "";
                const { data } = yield client.callApi("GET", `${endpoint}?${queryString}`);
                const screens = (data === null || data === void 0 ? void 0 : data.data) || [];
                for (const screenDetail of screens) {
                    AppStudioSDK_1.AppStudioSDK.setAppState(enums_1.ASStateTypes.INITIALIZED);
                    let screen = this.getItemById(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.id);
                    if (!screen) {
                        screen = new ASScreen_1.ASScreen(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.name);
                        screen.setId(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.id);
                        screen.setState(enums_1.ASStateTypes.INITIALIZED);
                        this.addItem(screen);
                        screen.setDependencyGraph(AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph());
                        screen.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                            id: screen.getId(),
                            type: "SCREEN",
                        }));
                    }
                    if (summary) {
                        screen.setId(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.id);
                        screen.setNavigationType(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.navigationType);
                        screen.setFirstScreen(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.firstScreen);
                        screen.setName(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.name);
                        if (screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.groupName) {
                            const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
                            const navigator = currentApp
                                .getBottomTabNavigators()
                                .getItemById(screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.groupName);
                            screen.setGroupName((navigator === null || navigator === void 0 ? void 0 : navigator.getName()) || "default");
                        }
                        if (screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.events) {
                            for (const event of screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.events) {
                                ASUtils_1.ASUtils.createMissingInstances(event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler);
                                const eventInstance = screen.setEvent(event === null || event === void 0 ? void 0 : event.event, event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler, event === null || event === void 0 ? void 0 : event.id);
                                eventInstance.setId(event === null || event === void 0 ? void 0 : event.id);
                            }
                        }
                        const screenWidgets = screenDetail === null || screenDetail === void 0 ? void 0 : screenDetail.widgets;
                        if (screenWidgets) {
                            yield this.initializeWidgetTree(screenWidgets, screen, true);
                        }
                        screen.setState(enums_1.ASStateTypes.PARTIALLY_LOADED);
                        AppStudioSDK_1.AppStudioSDK.getHistoryManager().addSnapshot("", screen.getPayload(), screen.getId());
                    }
                }
                AppStudioSDK_1.AppStudioSDK.setAppState(enums_1.ASStateTypes.LOADED);
                this.pageSize = (_a = data === null || data === void 0 ? void 0 : data.paging) === null || _a === void 0 ? void 0 : _a.pageSize;
                this.totalRecords = (_b = data === null || data === void 0 ? void 0 : data.paging) === null || _b === void 0 ? void 0 : _b.totalRecords;
                return summary ? this.getItems() : yield this.fetchScreenByIds(screens);
            }
            catch (e) {
                throw (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.FTCH_SCR_ERR);
            }
            finally {
                AppStudioSDK_1.AppStudioSDK.setAppState(enums_1.ASStateTypes.LOADED);
            }
        });
        this.fetchScreenByIds = (screenIdData) => __awaiter(this, void 0, void 0, function* () {
            var _c, _d, _e, _f, _g;
            try {
                const screensArr = [];
                for (const screenId of screenIdData) {
                    AppStudioSDK_1.AppStudioSDK.setAppState(enums_1.ASStateTypes.INITIALIZED);
                    const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                    const { data } = yield client.callApi("GET", `/screens/${screenId === null || screenId === void 0 ? void 0 : screenId.id}`);
                    const scr = data === null || data === void 0 ? void 0 : data.data;
                    const scrInstance = this.isItemExist(scr.id)
                        ? this.getItemById(scr.id)
                        : new ASScreen_1.ASScreen(scr.name);
                    scrInstance.setState(enums_1.ASStateTypes.INITIALIZED);
                    scrInstance.setId(scr === null || scr === void 0 ? void 0 : scr.id);
                    scrInstance.setName(scr.name);
                    scrInstance.setNavigationType(scr === null || scr === void 0 ? void 0 : scr.navigationType);
                    if (scr === null || scr === void 0 ? void 0 : scr.groupName) {
                        const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
                        const navigator = currentApp
                            .getBottomTabNavigators()
                            .getItemById(scr === null || scr === void 0 ? void 0 : scr.groupName);
                        scrInstance.setGroupName((navigator === null || navigator === void 0 ? void 0 : navigator.getName()) || "default");
                    }
                    scrInstance.setIsLoginRequired(scr === null || scr === void 0 ? void 0 : scr.isLoginRequired);
                    scrInstance.setFirstScreen((scr === null || scr === void 0 ? void 0 : scr.initRoute) || (scr === null || scr === void 0 ? void 0 : scr.firstScreen));
                    //clearing screen parameters array. this can be duplicated when designer background fetching the screen data
                    scrInstance.getScreenParams().clear();
                    ((_c = scr === null || scr === void 0 ? void 0 : scr.screenParams) !== null && _c !== void 0 ? _c : []).forEach((param) => {
                        const paramObject = param;
                        const paramInstance = new ASScreenParameter_1.ASScreenParameter();
                        paramInstance.setId(paramObject.id);
                        paramInstance.setDataType(paramObject.type);
                        paramInstance.setName(paramObject.name);
                        scrInstance.getScreenParams().addItem(paramInstance);
                    });
                    scrInstance.setTabIcon(scr === null || scr === void 0 ? void 0 : scr.tabIcon);
                    scrInstance.setTabTitle(scr === null || scr === void 0 ? void 0 : scr.tabTitle);
                    if (scr === null || scr === void 0 ? void 0 : scr.options) {
                        Object.keys(scr === null || scr === void 0 ? void 0 : scr.options).forEach((key) => {
                            if (key === constants_1.SCREEN_OPTIONS.SAFE_AREA) {
                                scrInstance.useSafeArea(scr === null || scr === void 0 ? void 0 : scr.options[constants_1.SCREEN_OPTIONS.SAFE_AREA]);
                            }
                            else if (key === constants_1.SCREEN_OPTIONS.BACKGROUND_COLOR) {
                                scrInstance.setBackgroundColor(scr === null || scr === void 0 ? void 0 : scr.options[constants_1.SCREEN_OPTIONS.BACKGROUND_COLOR]);
                            }
                        });
                    }
                    //clear events and widgets
                    scrInstance.clearEvents();
                    scrInstance.getWidgetList().clear();
                    const screenEvents = scr === null || scr === void 0 ? void 0 : scr.events;
                    for (const event of screenEvents) {
                        ASUtils_1.ASUtils.createMissingInstances(event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler);
                        const eventInstance = scrInstance.setEvent(event === null || event === void 0 ? void 0 : event.event, event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler, event === null || event === void 0 ? void 0 : event.id);
                        eventInstance.setId(event === null || event === void 0 ? void 0 : event.id);
                        if (event === null || event === void 0 ? void 0 : event.dataMapping) {
                            for (const key in event === null || event === void 0 ? void 0 : event.dataMapping) {
                                // ASUtils.createMissingInstances(
                                //   event?.eventHandlerType,
                                //   event?.eventHandler
                                // );
                                if (event === null || event === void 0 ? void 0 : event.dataMapping.hasOwnProperty(key)) {
                                    const valueObject = event === null || event === void 0 ? void 0 : event.dataMapping[key];
                                    eventInstance.setDataMapping(key, valueObject === null || valueObject === void 0 ? void 0 : valueObject.value);
                                }
                            }
                        }
                        if (event === null || event === void 0 ? void 0 : event.errorMessage) {
                            for (const key in event === null || event === void 0 ? void 0 : event.errorMessage) {
                                if (event === null || event === void 0 ? void 0 : event.errorMessage.hasOwnProperty(key)) {
                                    eventInstance.setErrorMessage(key, event.errorMessage[key]);
                                }
                            }
                        }
                    }
                    const screenWidgets = scr === null || scr === void 0 ? void 0 : scr.widgets;
                    if (screenWidgets) {
                        yield this.initializeWidgetTree(screenWidgets, scrInstance, false, undefined, null);
                    }
                    const screenComponents = scr === null || scr === void 0 ? void 0 : scr.components;
                    if (screenComponents) {
                        for (const component of screenComponents) {
                            const { id, name, description, lastUpdatedTime, lastSavedTime, dataMapping, } = component;
                            const scrComponent = scrInstance.addComponent(name);
                            scrComponent.setId(id);
                            scrComponent.setName(name);
                            scrComponent.setDescription(description);
                            scrComponent.setLastUpdatedTime(lastUpdatedTime);
                            scrComponent.setLastSavedTime(lastSavedTime);
                            scrComponent.setDataMapping(dataMapping);
                            const compWidgets = component === null || component === void 0 ? void 0 : component.widgets;
                            if (compWidgets) {
                                yield this.initializeWidgetTree(compWidgets, scrInstance, false, scrComponent, null);
                            }
                        }
                    }
                    //initialize screen data mapping
                    if (scr === null || scr === void 0 ? void 0 : scr.dataMapping) {
                        for (const key in scr === null || scr === void 0 ? void 0 : scr.dataMapping) {
                            if (scr === null || scr === void 0 ? void 0 : scr.dataMapping.hasOwnProperty(key)) {
                                scrInstance.setDataMapping(key, scr === null || scr === void 0 ? void 0 : scr.dataMapping[key]);
                            }
                        }
                    }
                    //initialize app bar config
                    const appBarConfig = scr === null || scr === void 0 ? void 0 : scr.appbar;
                    if (appBarConfig) {
                        const appHeaderInstance = new ASAppHeader_1.ASAppHeader();
                        appHeaderInstance.setId(appBarConfig.id);
                        appHeaderInstance.setIsEnabled(false);
                        appHeaderInstance.setTemplate(appBarConfig === null || appBarConfig === void 0 ? void 0 : appBarConfig.template);
                        appHeaderInstance.setIsDefault(appBarConfig === null || appBarConfig === void 0 ? void 0 : appBarConfig.isDefault);
                        //initializing app header styles
                        for (const prop of appBarConfig.properties) {
                            const property = new ASProperty_1.ASProperty();
                            property.setName(prop === null || prop === void 0 ? void 0 : prop.name);
                            property.setValue(prop === null || prop === void 0 ? void 0 : prop.value);
                            property.setValueList(prop === null || prop === void 0 ? void 0 : prop.valueList);
                            property.setIsStyleProp(prop === null || prop === void 0 ? void 0 : prop.isStyleProp);
                            property.setType(prop === null || prop === void 0 ? void 0 : prop.type);
                            property.setStyleProp(prop.styleProp);
                            appHeaderInstance.getProperties().addItem(property);
                        }
                        //initializing back button info
                        const backButton = appBarConfig.backButton;
                        appHeaderInstance
                            .getBackButton()
                            .setIsEnabled(String(backButton === null || backButton === void 0 ? void 0 : backButton.isEnabled).toLowerCase() === "true");
                        appHeaderInstance.getBackButton().setIcon(backButton === null || backButton === void 0 ? void 0 : backButton.icon);
                        appHeaderInstance.getBackButton().setSize(backButton === null || backButton === void 0 ? void 0 : backButton.size);
                        appHeaderInstance.getBackButton().setColor(backButton === null || backButton === void 0 ? void 0 : backButton.color);
                        appHeaderInstance
                            .getBackButton()
                            .setIsLargerBackButton(String(backButton === null || backButton === void 0 ? void 0 : backButton.isLargerBackButton).toLowerCase() === "true");
                        //initializing app header info
                        const headerTitle = appBarConfig.headerTitle;
                        appHeaderInstance.setHeaderTitle(headerTitle.title, headerTitle.alignment);
                        for (const prop of headerTitle.properties) {
                            const property = new ASProperty_1.ASProperty();
                            property.setName(prop === null || prop === void 0 ? void 0 : prop.name);
                            property.setValue(prop === null || prop === void 0 ? void 0 : prop.value);
                            property.setValueList(prop === null || prop === void 0 ? void 0 : prop.valueList);
                            property.setIsStyleProp(prop === null || prop === void 0 ? void 0 : prop.isStyleProp);
                            property.setType(prop === null || prop === void 0 ? void 0 : prop.type);
                            property.setStyleProp(prop.styleProp);
                            appHeaderInstance
                                .getHeaderTitle()
                                .getProperties()
                                .addItem(property);
                        }
                        //initializing actions
                        const actionItems = appBarConfig.actions;
                        for (const action of actionItems) {
                            const actionInstance = new ASAppHeaderAction_1.ASAppHeaderAction();
                            actionInstance.setId(action === null || action === void 0 ? void 0 : action.id);
                            actionInstance.setAlignment(action === null || action === void 0 ? void 0 : action.alignment);
                            actionInstance.setColor(action === null || action === void 0 ? void 0 : action.color);
                            actionInstance.setIcon(action === null || action === void 0 ? void 0 : action.icon);
                            actionInstance.setSize(action === null || action === void 0 ? void 0 : action.size);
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
                        scrInstance.assignAppHeader(appHeaderInstance);
                    }
                    const testSuiteId = (_d = scr === null || scr === void 0 ? void 0 : scr.testSuite) === null || _d === void 0 ? void 0 : _d.id;
                    if (testSuiteId) {
                        const { data: testSuiteDetailResponse } = yield client.callApi("GET", `/test-suites/${testSuiteId}`);
                        const testTestSuitedata = testSuiteDetailResponse.data;
                        if (testTestSuitedata) {
                            scrInstance
                                .getTestSuite()
                                .setDescription(testTestSuitedata.description);
                            scrInstance.getTestSuite().setId(testTestSuitedata.id);
                            scrInstance
                                .getTestSuite()
                                .setLastUpdatedTime(testTestSuitedata.lastUpdatedTime);
                            scrInstance
                                .getTestSuite()
                                .setScreenId((_e = testTestSuitedata.screenId) !== null && _e !== void 0 ? _e : scr === null || scr === void 0 ? void 0 : scr.id);
                            scrInstance
                                .getTestSuite()
                                .setDescription(testTestSuitedata.description);
                            scrInstance.getTestSuite().setStatus(testTestSuitedata.status);
                            (_f = testTestSuitedata.preconditions) === null || _f === void 0 ? void 0 : _f.forEach((precondition) => {
                                scrInstance
                                    .getTestSuite()
                                    .addPreCondition(precondition.action, precondition.description, precondition.testCaseId);
                            });
                            (_g = testTestSuitedata.testCases) === null || _g === void 0 ? void 0 : _g.forEach((testcase) => {
                                var _a, _b, _c, _d;
                                const testCase = new ASTestCase_1.ASTestCase();
                                testCase.setId(testcase.id);
                                testCase.setTitle(testcase.title);
                                testCase.setWidgetId(testcase.widgetId);
                                testCase.setTestReport((_a = testcase.testReport) === null || _a === void 0 ? void 0 : _a.status, (_b = testcase.testReport) === null || _b === void 0 ? void 0 : _b.error);
                                (_c = testcase.testData) === null || _c === void 0 ? void 0 : _c.forEach((td) => {
                                    testCase.addTestData(td.name, td.type, td.value);
                                });
                                testCase.setType(testcase.type);
                                testCase.setDisplayTcId(testcase.displayTcId);
                                (_d = testcase.steps) === null || _d === void 0 ? void 0 : _d.forEach((ts) => {
                                    const step = new ASTestStep_1.ASTestStep();
                                    step.setAction(ts.action);
                                    step.setElement(ts.element);
                                    step.setType(ts.type);
                                    step.setValue(ts.value);
                                    step.setEnvVar(ts.envVar);
                                    step.setWidgetId(ts.widgetId);
                                    step.setWaitForElement(ts.waitForElement);
                                    step.setDelay(ts.delay);
                                    step.setTimeout(ts.timeout);
                                    step.setOptional(ts.optional);
                                    step.setId(ts.id);
                                    step.setDescription(ts.description);
                                    step.setRetry(ts.retry);
                                    step.setScreenshot(ts.screenshot);
                                    step.setDismissKeyboard(ts.dismissKeyboard);
                                    testCase.addStep(step);
                                });
                                scrInstance.getTestSuite().addTestCase(testCase);
                            });
                        }
                    }
                    scrInstance.setState(enums_1.ASStateTypes.LOADED);
                    screensArr.push(scrInstance);
                    if (!this.isItemExist(scrInstance.getId())) {
                        this.addItem(scrInstance);
                        scrInstance.setDependencyGraph(AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph());
                        scrInstance.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                            id: scrInstance.getId(),
                            type: "SCREEN",
                        }));
                    }
                    //create snapshot
                    const payload = yield scrInstance.getPayload();
                    AppStudioSDK_1.AppStudioSDK.getHistoryManager().addSnapshot("", payload, scrInstance.getId());
                }
                AppStudioSDK_1.AppStudioSDK.setAppState(enums_1.ASStateTypes.LOADED);
                return screensArr;
            }
            catch (e) {
                throw (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.FETCH_SCR_ID_ERR);
            }
            finally {
                AppStudioSDK_1.AppStudioSDK.setAppState(enums_1.ASStateTypes.LOADED);
            }
        });
        this.getFirstScreen = () => {
            return this.getItems().find((item) => item.getFirstScreen());
        };
        this.delete = (id) => __awaiter(this, void 0, void 0, function* () {
            var _h;
            const screenInstance = this.getItemById(id);
            if (!screenInstance) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.INCORRECT_SCREEN_ID);
            }
            const screenDependengyGraph = screenInstance
                .getDependencyGraph()
                .getItemById(id);
            const screenIncomings = screenDependengyGraph === null || screenDependengyGraph === void 0 ? void 0 : screenDependengyGraph.getIncoming();
            const isReferencingDependencyExist = (screenIncomings === null || screenIncomings === void 0 ? void 0 : screenIncomings.find((incomingNode) => incomingNode.getType() === "reference")) !== undefined;
            if (isReferencingDependencyExist) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.DELETE_ERR_DATA_MAPPING_INCLUDED.replace("${name}", (screenInstance === null || screenInstance === void 0 ? void 0 : screenInstance.getName()) || "").replace("${type}", "screen"));
            }
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const payload = (_h = screenInstance
                    .getDependencyGraph()
                    .getItemById(id)) === null || _h === void 0 ? void 0 : _h.getIncoming();
                yield client.callApi("POST", `/screens/${id}/delete-dependencies`, payload);
                // Handle removal
                screenInstance.getDependencyGraph().removeDependencyNode(id);
                if (screenInstance.getNavigationType() === "tab") {
                    const bottomTabNavigator = AppStudioSDK_1.AppStudioSDK.getAppManager()
                        .getCurrentApp()
                        .getBottomTabNavigators()
                        .getItemByName(screenInstance.getGroupName());
                    if (bottomTabNavigator) {
                        bottomTabNavigator
                            .getTabs()
                            .deleteItemByName(screenInstance.getName());
                    }
                }
                this.deleteItemById(id);
            }
            catch (err) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.SCREEN_DELETE_ERROR.replace("${name}", (screenInstance === null || screenInstance === void 0 ? void 0 : screenInstance.getName()) || ""));
            }
        });
    }
    initializeWidgetTree(widgetJson, screenRef, summary = false, component, parentWidget = null // This is for keeping track of parent
    ) {
        return __awaiter(this, void 0, void 0, function* () {
            for (const widgetData of widgetJson) {
                // Create the widget instance from the JSON data
                const widget = yield ASWidgetFactory_1.ASWidgetFactory.createFromJson(widgetData, screenRef, summary);
                // If this is a top-level widget (i.e., no parent provided), add it to the widget list
                if (!parentWidget) {
                    if (component) {
                        component.getWidgetList().addItem(widget);
                    }
                    else {
                        screenRef.getWidgetList().addItem(widget);
                    }
                }
                else {
                    // Add the widget as a child of the current parent
                    parentWidget.addItem(widget);
                }
                // Recursively handle child widgets (if any)
                if (widgetData.widgets &&
                    Array.isArray(widgetData.widgets) &&
                    widgetData.widgets.length > 0) {
                    yield this.initializeWidgetTree(widgetData.widgets, screenRef, summary, component, widget);
                }
            }
        });
    }
}
exports.ASScreenList = ASScreenList;
