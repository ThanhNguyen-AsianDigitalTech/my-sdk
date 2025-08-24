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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASScreenLibrary = void 0;
const ASAppHeader_1 = require("../app-header/ASAppHeader");
const ASAppHeaderAction_1 = require("../app-header/ASAppHeaderAction");
const ASObjectList_1 = require("../ASObjectList");
const ASProperty_1 = require("../ASProperty");
const ASScreen_1 = require("../ASScreen");
const ASScreenParameter_1 = require("../ASScreenParameter");
const constants_1 = require("../assets/constants");
const ASWidgetFactory_1 = require("../ASWidgetFactory");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const ASTestCase_1 = require("../test-suite/ASTestCase");
const ASTestStep_1 = require("../test-suite/ASTestStep");
const ASWidgetTestCaseGenerator_1 = require("../test-suite/ASWidgetTestCaseGenerator");
const ASUtils_1 = require("./ASUtils");
const enums_1 = require("./enums");
class ASScreenLibrary extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.getTotalRecordsScreenLayout = () => {
            return this.totalRecordsScreenTemplate;
        };
        this.getTotalRecordsLayoutTemplate = () => {
            return this.totalRecordsLayoutTemplate;
        };
        this.fetchAllScreenTemplates = (summary = true) => __awaiter(this, void 0, void 0, function* () {
            const result = [];
            result.push(...(yield this.fetchAllScreenForTemplate(enums_1.ASScreenTemplateEnum.LAYOUT_TEMPLATE, summary)));
            result.push(...(yield this.fetchAllScreenForTemplate(enums_1.ASScreenTemplateEnum.SCREEN_TEMPLATE, summary)));
            return result;
        });
        this.fetchNextScreen = ({ paginationOptions, type, searchText, summary = true, }) => __awaiter(this, void 0, void 0, function* () {
            try {
                const fetchPage = (page) => __awaiter(this, void 0, void 0, function* () {
                    var _b;
                    const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                    const { data } = yield client.callApi("GET", "/screens", undefined, {
                        pageSize: paginationOptions.pageSize,
                        pageNumber: page,
                        sort: "name",
                        type,
                        searchText,
                    });
                    const screens = (_b = data === null || data === void 0 ? void 0 : data.data) !== null && _b !== void 0 ? _b : [];
                    const screenDetails = summary
                        ? this.fetchScreensTemplateSummary(screens)
                        : yield this.fetchScreenByIds(screens);
                    // Update pagination info
                    const pagingInfo = data === null || data === void 0 ? void 0 : data.paging;
                    if (type === "LayoutTemplate") {
                        this.totalRecordsLayoutTemplate = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.totalRecords;
                    }
                    else {
                        this.totalRecordsScreenTemplate = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.totalRecords;
                    }
                    return screenDetails;
                });
                this.clear();
                return yield fetchPage(paginationOptions.pageNumber);
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SCR_TEMPLATE_FTCH_ERR);
            }
        });
        this.fetchScreenMetadata = (screenId, deep = false) => __awaiter(this, void 0, void 0, function* () {
            var _c;
            const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
            const { data: metadataData } = yield client.callApi("GET", `/screens/${screenId}/metadata`, null, {
                deep: deep,
            });
            const srcMetadata = (_c = metadataData === null || metadataData === void 0 ? void 0 : metadataData.data) !== null && _c !== void 0 ? _c : [];
            const resultMetadata = [];
            srcMetadata.forEach((metadata) => {
                resultMetadata.push(metadata);
            });
            return resultMetadata;
        });
        this.fetchScreenByIds = (screenIdData) => __awaiter(this, void 0, void 0, function* () {
            try {
                const screensArr = [];
                for (const screenId of screenIdData) {
                    const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                    const { data } = yield client.callApi("GET", `/screens/${screenId === null || screenId === void 0 ? void 0 : screenId.id}`);
                    const scr = data === null || data === void 0 ? void 0 : data.data;
                    let scrInstance = this.isItemExist(scr.id)
                        ? this.getItemById(scr.id)
                        : new ASScreen_1.ASScreen(scr.name, scr.type);
                    scrInstance = yield ASScreenLibrary.createASScreenFromDataSouce(scrInstance, scr);
                    screensArr.push(scrInstance);
                    if (!this.isItemExist(scrInstance.getId())) {
                        this.addItem(scrInstance);
                    }
                }
                return screensArr;
            }
            catch (e) {
                throw (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.FETCH_SCR_ID_ERR);
            }
            finally {
            }
        });
    }
    static getInstance() {
        if (!ASScreenLibrary.instance) {
            ASScreenLibrary.instance = new ASScreenLibrary();
        }
        return ASScreenLibrary.instance;
    }
    fetchScreensTemplateSummary(screens) {
        const result = [];
        if (!screens || screens.length === 0) {
            return result;
        }
        for (const screenSrc of screens) {
            if (screenSrc) {
                const screen = new ASScreen_1.ASScreen(screenSrc.name, screenSrc.type);
                screen.setId(screenSrc.id);
                screen.setDescription(screenSrc.description);
                screen.setDisplayImage(screenSrc.displayImage);
                result.push(screen);
            }
        }
        return result;
    }
    static initializeWidgetTree(widgetJson, screenRef, summary = false, component, parentWidget = null // This is for keeping track of parent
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
                    yield ASScreenLibrary.initializeWidgetTree(widgetData.widgets, screenRef, summary, component, widget);
                }
            }
        });
    }
    fetchAllScreenForTemplate(type, summary = true) {
        return __awaiter(this, void 0, void 0, function* () {
            let pageNumber = 1;
            const pageSize = 10;
            let moreData = true;
            const result = [];
            while (moreData) {
                const data = yield this.fetchNextScreen({
                    paginationOptions: { pageNumber, pageSize },
                    type,
                    summary,
                });
                data && result.push(...data);
                // Check if there is more data
                moreData = ASUtils_1.ASUtils.hasMoreData(pageSize, pageNumber, type === enums_1.ASScreenTemplateEnum.SCREEN_TEMPLATE
                    ? this.totalRecordsScreenTemplate
                    : this.totalRecordsLayoutTemplate);
                // Move to the next page
                pageNumber++;
            }
            return result;
        });
    }
}
exports.ASScreenLibrary = ASScreenLibrary;
_a = ASScreenLibrary;
ASScreenLibrary.createASScreenFromDataSouce = (scrInstance, scr) => __awaiter(void 0, void 0, void 0, function* () {
    var _b, _c, _d, _e, _f, _g, _h;
    scrInstance.setState(enums_1.ASStateTypes.INITIALIZED);
    scrInstance.setId(scr === null || scr === void 0 ? void 0 : scr.id);
    scrInstance.setIsLoginRequired(scr === null || scr === void 0 ? void 0 : scr.isLoginRequired);
    ((_b = scr === null || scr === void 0 ? void 0 : scr.screenParams) !== null && _b !== void 0 ? _b : []).forEach((param) => {
        const paramObject = param;
        const paramInstance = new ASScreenParameter_1.ASScreenParameter();
        paramInstance.setId(paramObject.id);
        paramInstance.setDataType(paramObject.type);
        paramInstance.setName(paramObject.name);
        scrInstance.getScreenParams().addItem(paramInstance);
    });
    scrInstance.setTabIcon(scr === null || scr === void 0 ? void 0 : scr.tabIcon);
    scrInstance.setTabTitle(scr === null || scr === void 0 ? void 0 : scr.tabTitle);
    scrInstance.setType(scr === null || scr === void 0 ? void 0 : scr.type);
    scrInstance.setDisplayImage(scr === null || scr === void 0 ? void 0 : scr.displayImage);
    const srcMetadata = scr === null || scr === void 0 ? void 0 : scr.metadata;
    if (srcMetadata) {
        Object.entries(srcMetadata).forEach(([key, value]) => {
            scrInstance.setMetadata(key, value);
        });
    }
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
    const screenEvents = (_c = scr === null || scr === void 0 ? void 0 : scr.events) !== null && _c !== void 0 ? _c : [];
    if (screenEvents.length > 0) {
        for (const event of screenEvents) {
            ASUtils_1.ASUtils.createMissingInstances(event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler);
            const eventInstance = scrInstance.setEvent(event === null || event === void 0 ? void 0 : event.event, event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler, event === null || event === void 0 ? void 0 : event.id);
            eventInstance.setId(event === null || event === void 0 ? void 0 : event.id);
            if (event === null || event === void 0 ? void 0 : event.dataMapping) {
                for (const key in event === null || event === void 0 ? void 0 : event.dataMapping) {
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
    }
    const screenWidgets = (_d = scr === null || scr === void 0 ? void 0 : scr.widgets) !== null && _d !== void 0 ? _d : [];
    if (screenWidgets) {
        yield ASScreenLibrary.initializeWidgetTree(screenWidgets, scrInstance, false, undefined, null);
    }
    const screenComponents = (_e = scr === null || scr === void 0 ? void 0 : scr.components) !== null && _e !== void 0 ? _e : [];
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
                yield ASScreenLibrary.initializeWidgetTree(compWidgets, scrInstance, false, scrComponent, null);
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
            appHeaderInstance.getHeaderTitle().getProperties().addItem(property);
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
    const testTestSuitedata = scr === null || scr === void 0 ? void 0 : scr.testSuite;
    if (testTestSuitedata) {
        scrInstance.getTestSuite().setDescription(testTestSuitedata.description);
        scrInstance.getTestSuite().setId(testTestSuitedata.id);
        scrInstance
            .getTestSuite()
            .setLastUpdatedTime(testTestSuitedata.lastUpdatedTime);
        scrInstance
            .getTestSuite()
            .setScreenId((_f = testTestSuitedata.screenId) !== null && _f !== void 0 ? _f : scr === null || scr === void 0 ? void 0 : scr.id);
        scrInstance.getTestSuite().setDescription(testTestSuitedata.description);
        scrInstance.getTestSuite().setStatus(testTestSuitedata.status);
        (_g = testTestSuitedata.preconditions) === null || _g === void 0 ? void 0 : _g.forEach((precondition) => {
            // Since launch app is added by default
            if (precondition.action !== ASWidgetTestCaseGenerator_1.ASTestCaseQueryAction.launchApp) {
                scrInstance
                    .getTestSuite()
                    .addPreCondition(precondition.action, precondition.description);
            }
        });
        (_h = testTestSuitedata.testCases) === null || _h === void 0 ? void 0 : _h.forEach((testcase) => {
            var _b, _c, _d, _e;
            const testCase = new ASTestCase_1.ASTestCase();
            testCase.setId(testcase.id);
            testCase.setTitle(testcase.title);
            testCase.setWidgetId(testcase.widgetId);
            testCase.setTestReport((_b = testcase.testReport) === null || _b === void 0 ? void 0 : _b.status, (_c = testcase.testReport) === null || _c === void 0 ? void 0 : _c.error);
            (_d = testcase.testData) === null || _d === void 0 ? void 0 : _d.forEach((td) => {
                testCase.addTestData(td.name, td.type, td.value);
            });
            (_e = testcase.steps) === null || _e === void 0 ? void 0 : _e.forEach((ts) => {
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
    scrInstance.setState(enums_1.ASStateTypes.LOADED);
    return scrInstance;
});
exports.default = ASScreenLibrary.getInstance();
