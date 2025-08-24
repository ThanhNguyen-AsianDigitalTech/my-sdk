"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTestEventRequiredFormFields = exports.getScreensForEvent = exports.createStepDataFieldName = exports.ASWidgetTestCaseGenerator = exports.ASTestCaseQueryAction = exports.ASTestCaseQueryBy = void 0;
const ASTestCase_1 = require("./ASTestCase");
const ASTestStep_1 = require("./ASTestStep");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
var ASTestCaseQueryBy;
(function (ASTestCaseQueryBy) {
    ASTestCaseQueryBy["id"] = "id";
    ASTestCaseQueryBy["text"] = "text";
    ASTestCaseQueryBy["type"] = "type";
})(ASTestCaseQueryBy = exports.ASTestCaseQueryBy || (exports.ASTestCaseQueryBy = {}));
var ASTestCaseQueryAction;
(function (ASTestCaseQueryAction) {
    ASTestCaseQueryAction["assertVisible"] = "assertVisible";
    ASTestCaseQueryAction["assertScreenVisible"] = "assertScreenVisible";
    ASTestCaseQueryAction["assertScreenNotVisible"] = "assertScreenNotVisible";
    ASTestCaseQueryAction["assertNotVisible"] = "assertNotVisible";
    ASTestCaseQueryAction["assertTrue"] = "assertTrue";
    ASTestCaseQueryAction["back"] = "back";
    ASTestCaseQueryAction["copyTextFrom"] = "copyTextFrom";
    ASTestCaseQueryAction["eraseText"] = "eraseText";
    ASTestCaseQueryAction["extendedWaitUntil"] = "extendedWaitUntil";
    ASTestCaseQueryAction["hideKeyboard"] = "hideKeyboard";
    ASTestCaseQueryAction["inputText"] = "inputText";
    ASTestCaseQueryAction["killApp"] = "killApp";
    ASTestCaseQueryAction["launchApp"] = "launchApp";
    ASTestCaseQueryAction["openLink"] = "openLink";
    ASTestCaseQueryAction["pressKey"] = "pressKey";
    ASTestCaseQueryAction["pasteText"] = "pasteText";
    ASTestCaseQueryAction["repeat"] = "repeat";
    ASTestCaseQueryAction["retry"] = "retry";
    ASTestCaseQueryAction["scroll"] = "scroll";
    ASTestCaseQueryAction["swipe"] = "swipe";
    ASTestCaseQueryAction["tapOn"] = "tapOn";
    ASTestCaseQueryAction["doubleTapOn"] = "doubleTapOn";
    ASTestCaseQueryAction["longPressOn"] = "longPressOn";
    ASTestCaseQueryAction["takeScreenshot"] = "takeScreenshot";
    ASTestCaseQueryAction["startRecording"] = "startRecording";
    ASTestCaseQueryAction["stopRecording"] = "stopRecording";
    ASTestCaseQueryAction["waitForAnimationToEnd"] = "waitForAnimationToEnd";
    ASTestCaseQueryAction["scrollUntilVisible"] = "scrollUntilVisible";
    ASTestCaseQueryAction["selectDate"] = "selectDate";
    ASTestCaseQueryAction["selectDropDown"] = "selectDropDown";
    ASTestCaseQueryAction["enterPin"] = "enterPin";
    ASTestCaseQueryAction["increaseCounter"] = "increaseCounter";
    ASTestCaseQueryAction["decreaseCounter"] = "decreaseCounter";
    ASTestCaseQueryAction["slide"] = "slide";
    ASTestCaseQueryAction["executeTestCase"] = "executeTestCase";
    ASTestCaseQueryAction["searchTextInDropDown"] = "searchTextInDropDown";
})(ASTestCaseQueryAction = exports.ASTestCaseQueryAction || (exports.ASTestCaseQueryAction = {}));
class ASWidgetTestCaseGenerator {
    constructor(widget) {
        this.generateTestCases = () => {
            if (!this.isWidgetTypeSupported(this.widget.getType())) {
                return [];
            }
            const testCases = [];
            const mandatoryTestCases = [];
            switch (this.widget.getType()) {
                // Input
                case "ASTextField":
                case "ASRichText":
                case "ASTextField":
                case "ASPasswordTextField":
                    mandatoryTestCases.push(...this.generateInputMandatoryTestCases());
                    mandatoryTestCases.push(...this.generateValidationRuleTestCases(this.widget));
                    break;
                // Button
                case "ASButton":
                case "ASCheckBox":
                case "ASSwitch":
                case "ASRadioButton":
                case "ASIconButton":
                case "ASFloatingActionButton":
                case "ASDualIconRowButton":
                case "ASSwipeButton":
                    mandatoryTestCases.push(...this.generateButtonMandatoryTestCases());
                    break;
                // Label
                case "ASText":
                case "ASExpandableText":
                case "ASAppBar":
                case "ASBadge":
                case "ASTimer":
                    mandatoryTestCases.push(...this.generateLabelMandatoryTestCases());
                    break;
                // Dropdown
                case "ASDropDown":
                case "ASChoiceChips":
                    mandatoryTestCases.push(...this.generateDropdownMandatoryTestCases());
                    break;
                // Date picker
                case "ASDatePicker":
                    mandatoryTestCases.push(...this.generateDatePickerMandatoryTestCases());
                    break;
                // Pin
                case "ASPin":
                    mandatoryTestCases.push(...this.generatePinMandatoryTestCases());
                    break;
                // Slider
                case "ASSlider":
                    mandatoryTestCases.push(...this.generateSliderMandatoryTestCases());
                    break;
                // Counter
                case "ASCounter":
                    mandatoryTestCases.push(...this.generateCounterMandatoryTestCases());
                    break;
                default:
                    mandatoryTestCases.push(...this.generateAssertVisibleTestCase());
                    break;
            }
            testCases.push(...mandatoryTestCases);
            testCases.push(...this.generateEventsTestCases());
            return testCases;
        };
        this.isWidgetTypeSupported = (widgetType) => {
            const unSupportedTypes = [
                "ASContainer",
                "ASColumn",
                "ASRow",
                "ASStack",
                "ASListView",
                "ASDivider",
                "ASVerticalDivider",
                "ASPageView",
                "ASWrap",
                "ASSpacer",
                "ASForm",
                "ASTabView",
                "ASTabs",
                "ASBottomSheet",
                "ASLoadingScreen",
                "ASLoadingIndicator",
            ];
            return !unSupportedTypes.includes(widgetType);
        };
        this.generateAssertVisibleTestCase = () => {
            const testCase = new ASTestCase_1.ASTestCase();
            testCase.setTitle(`Test ${this.widget.getName()}`);
            testCase.setDescription(`This test case checks if the ${this.widget.getName()} works correctly.`);
            testCase.setWidgetId(this.widget.getId());
            testCase.setScreenId(this.widget.getScreenRef().getId());
            testCase.setType(this.widget.getType());
            const widgetTestId = this.getWidgetElementQuery(this.widget);
            const step = this.waitForElementRenderStep(widgetTestId);
            testCase.addStep(step);
            return [testCase];
        };
        // MARK: - Label types
        this.generateLabelMandatoryTestCases = () => {
            const testCase = new ASTestCase_1.ASTestCase();
            testCase.setTitle(`Test ${this.widget.getName()} label`);
            testCase.setDescription(`This test case checks if the ${this.widget.getName()} label works correctly.`);
            testCase.setWidgetId(this.widget.getId());
            testCase.setScreenId(this.widget.getScreenRef().getId());
            testCase.setType(this.widget.getType());
            const widgetTestId = this.getWidgetElementQuery(this.widget);
            const step = this.waitForElementRenderStep(widgetTestId);
            testCase.addStep(step);
            return [testCase];
        };
        // MARK: - Input types
        this.generateInputMandatoryTestCases = () => {
            const testCase = new ASTestCase_1.ASTestCase();
            testCase.setTitle(`Test ${this.widget.getName()} input`);
            testCase.setDescription(`This test case checks if the ${this.widget.getName()} input works correctly.`);
            testCase.setWidgetId(this.widget.getId());
            testCase.setScreenId(this.widget.getScreenRef().getId());
            testCase.setType(this.widget.getType());
            // TO-DO: Add steps to get valid value from AI service
            const validTextValue = "";
            testCase.addTestData("VALID_VALUE", "string", validTextValue);
            const widgetTestId = this.getWidgetElementQuery(this.widget);
            // Assert visible
            const step0 = this.waitForElementRenderStep(widgetTestId);
            // Type valid text
            const step1 = this.inputSteps(widgetTestId, validTextValue);
            // Asert visible
            const step2 = this.waitForElementRenderStep(validTextValue, ASTestCaseQueryBy.text);
            // Clear text
            const step3 = this.clearInputSteps(widgetTestId);
            // Type long text
            const step4 = this.inputSteps(widgetTestId, Array.from({ length: 100 }, () => "a").join(""));
            // Clear text
            const step5 = this.clearInputSteps(widgetTestId);
            // Type special characters text
            const step6 = this.inputSteps(widgetTestId, "`~!@#$%^&*()-_=+[{]}\\|;:'\",<.>/?");
            // Clear text
            const step7 = this.clearInputSteps(widgetTestId);
            testCase.addStep(step0);
            testCase.addStep(step1);
            testCase.addStep(step2);
            testCase.addStep(step3);
            testCase.addStep(step4);
            testCase.addStep(step5);
            testCase.addStep(step6);
            testCase.addStep(step7);
            return [testCase];
        };
        // Pin
        this.generatePinMandatoryTestCases = () => {
            var _a;
            const testCase = new ASTestCase_1.ASTestCase();
            testCase.setTitle(`Test ${this.widget.getName()} pin input`);
            testCase.setDescription(`This test case checks if the ${this.widget.getName()} pin input works correctly.`);
            testCase.setWidgetId(this.widget.getId());
            testCase.setScreenId(this.widget.getScreenRef().getId());
            testCase.setType(this.widget.getType());
            const allProperties = this.widget.getProperties();
            const pinLength = (_a = allProperties["pinLength"]) !== null && _a !== void 0 ? _a : "10";
            const widgetTestId = this.getWidgetElementQuery(this.widget);
            // Assert visible
            const step0 = this.waitForElementRenderStep(widgetTestId);
            testCase.addStep(step0);
            // Tap on pin field
            const step1 = this.enterPinStep(widgetTestId, Array(pinLength).fill("1").join(""));
            testCase.addStep(step0);
            testCase.addStep(step1);
            return [testCase];
        };
        // Slider
        this.generateSliderMandatoryTestCases = () => {
            const testCase = new ASTestCase_1.ASTestCase();
            testCase.setTitle(`Test ${this.widget.getName()} slider input`);
            testCase.setDescription(`This test case checks if the ${this.widget.getName()} slider input works correctly.`);
            testCase.setWidgetId(this.widget.getId());
            testCase.setScreenId(this.widget.getScreenRef().getId());
            testCase.setType(this.widget.getType());
            const widgetTestId = this.getWidgetElementQuery(this.widget);
            // Assert visible
            const step0 = this.waitForElementRenderStep(widgetTestId);
            testCase.addStep(step0);
            // Perform slide
            const step1 = this.slideStep(widgetTestId, "2");
            testCase.addStep(step0);
            testCase.addStep(step1);
            return [testCase];
        };
        // Counter
        this.generateCounterMandatoryTestCases = () => {
            const testCase = new ASTestCase_1.ASTestCase();
            testCase.setTitle(`Test ${this.widget.getName()} counter input`);
            testCase.setDescription(`This test case checks if the ${this.widget.getName()} counter input works correctly.`);
            testCase.setWidgetId(this.widget.getId());
            testCase.setScreenId(this.widget.getScreenRef().getId());
            testCase.setType(this.widget.getType());
            const widgetTestId = this.getWidgetElementQuery(this.widget);
            // Assert visible
            const step0 = this.waitForElementRenderStep(widgetTestId);
            testCase.addStep(step0);
            // Perform increase counter
            const step1 = this.performCounterAction(widgetTestId, ASTestCaseQueryAction.increaseCounter);
            const step2 = this.performCounterAction(widgetTestId, ASTestCaseQueryAction.decreaseCounter);
            testCase.addStep(step0);
            testCase.addStep(step1);
            testCase.addStep(step2);
            return [testCase];
        };
        // MARK: - Button types
        this.generateButtonMandatoryTestCases = () => {
            const testCase = new ASTestCase_1.ASTestCase();
            testCase.setTitle(`Test ${this.widget.getName()} button`);
            testCase.setDescription(`This test case checks if the ${this.widget.getName()} button works correctly.`);
            testCase.setWidgetId(this.widget.getId());
            testCase.setScreenId(this.widget.getScreenRef().getId());
            testCase.setType(this.widget.getType());
            const widgetTestId = this.getWidgetElementQuery(this.widget);
            // Assert visible
            const step0 = this.waitForElementRenderStep(widgetTestId);
            testCase.addStep(step0);
            // Tap button
            const step = this.tapStep(widgetTestId);
            testCase.addStep(step);
            return [testCase];
        };
        // MARK: - Selection types
        // Dropdown
        this.generateDropdownMandatoryTestCases = () => {
            var _a, _b;
            const testCase = new ASTestCase_1.ASTestCase();
            testCase.setTitle(`Test ${this.widget.getName()} dropdown`);
            testCase.setDescription(`This test case checks if the ${this.widget.getName()} dropdown works correctly.`);
            testCase.setWidgetId(this.widget.getId());
            testCase.setScreenId(this.widget.getScreenRef().getId());
            testCase.setType(this.widget.getType());
            const widgetTestId = this.getWidgetElementQuery(this.widget);
            // Assert visible
            const step0 = this.waitForElementRenderStep(widgetTestId);
            testCase.addStep(step0);
            // Show dropdown
            const allProperties = this.widget.getProperties();
            const options = allProperties["options"];
            const firstOption = (_b = (_a = options === null || options === void 0 ? void 0 : options[0]) === null || _a === void 0 ? void 0 : _a.label) !== null && _b !== void 0 ? _b : "";
            const steps = this.selectDropdownSteps(widgetTestId, firstOption);
            steps.forEach((s) => {
                testCase.addStep(s);
            });
            return [testCase];
        };
        // Date Picker
        this.generateDatePickerMandatoryTestCases = () => {
            const testCase = new ASTestCase_1.ASTestCase();
            testCase.setTitle(`Test ${this.widget.getName()} picker`);
            testCase.setDescription(`This test case checks if the ${this.widget.getName()} picker works correctly.`);
            testCase.setWidgetId(this.widget.getId());
            testCase.setScreenId(this.widget.getScreenRef().getId());
            testCase.setType(this.widget.getType());
            const widgetTestId = this.getWidgetElementQuery(this.widget);
            // Assert visible
            const step0 = this.waitForElementRenderStep(widgetTestId);
            testCase.addStep(step0);
            // Show date picker
            const steps = this.selectDatePickerSteps(widgetTestId, new Date().toDateString());
            steps.forEach((s) => {
                testCase.addStep(s);
            });
            return [testCase];
        };
        this.generateEventsTestCases = () => {
            const testCases = [];
            this.widget.getEvents().forEach((event) => {
                const eventType = event.getEvent();
                if (eventType === "onPress") {
                    testCases.push(...this.generateEventTestCases(event));
                }
            });
            return testCases;
        };
        // MARK: - Event test cases
        this.generateEventTestCases = (event) => {
            const nextDestinationScreens = (0, exports.getScreensForEvent)(event);
            const testCases = [];
            nextDestinationScreens.forEach((nextDestinationScreen) => {
                const testCase = new ASTestCase_1.ASTestCase();
                testCase.setTitle(`Test navigation event for widget ${this.widget.getName()} with event ${event.getEvent()} in screen ${this.widget
                    .getScreenRef()
                    .getName()} should navigate to ${nextDestinationScreen.getName()}`);
                testCase.setWidgetId(this.widget.getId());
                testCase.setScreenId(this.widget.getScreenRef().getId());
                testCase.setType(this.widget.getType());
                const eventDataMapping = event.getDataMapping();
                const eventRequiredFields = (0, exports.getTestEventRequiredFormFields)(JSON.stringify(eventDataMapping));
                if (eventRequiredFields.length > 0) {
                    // Need further test steps to fill in required fields
                    const requiredWidgets = eventRequiredFields
                        .map((field) => {
                        return this.widget
                            .getScreenRef()
                            .getWidgetList()
                            .getItemByName(field);
                    })
                        .filter((w) => w !== undefined);
                    // Steps to fill data in the required widgets
                    requiredWidgets.forEach((requiredWidget) => {
                        const dataKey = (0, exports.createStepDataFieldName)(requiredWidget.getName());
                        // TO-DO: Add steps to get valid value from AI service
                        const testDataValue = "";
                        testCase.addTestData(dataKey, "string", testDataValue);
                        const steps = this.fillDataStepsForWidget(requiredWidget, testDataValue);
                        steps.forEach((step) => {
                            testCase.addStep(step);
                        });
                    });
                }
                const widgetTestId = this.getWidgetElementQuery(this.widget);
                const step = this.tapStep(widgetTestId);
                testCase.addStep(step);
                if (nextDestinationScreen) {
                    testCase.addStep(this.waitForElementRenderStep(nextDestinationScreen.getId(), ASTestCaseQueryBy.id, "screen", `Wait for screen ${nextDestinationScreen.getName()} to render`, true));
                    testCases.push(testCase);
                }
            });
            return testCases;
        };
        // MARK: - Validation rules test cases
        this.generateValidationRuleTestCases = (widget) => {
            const validationRules = widget.getValidations();
            const testCase = new ASTestCase_1.ASTestCase();
            testCase.setTitle(`Test ${widget.getName()} validation rules`);
            testCase.setDescription(`This test case checks if the ${widget.getName()} input works with validation rules.`);
            testCase.setWidgetId(widget.getId());
            testCase.setType(widget.getType());
            testCase.setScreenId(widget.getScreenRef().getId());
            let shouldSkip = true;
            validationRules.forEach((validationRule) => {
                if (validationRule.getType() === "min") {
                    shouldSkip = false;
                    const widgetTestId = this.getWidgetElementQuery(widget);
                    const length = parseInt(validationRule.getRule()) - 1;
                    const text = Array.from({ length }, () => "a").join("");
                    const step = this.inputSteps(widgetTestId, text);
                    const step2 = this.hideKeyboardStep();
                    const step3 = this.waitForElementRenderStep(validationRule.getErrorMessage(), ASTestCaseQueryBy.text);
                    testCase.addStep(step);
                    testCase.addStep(step2);
                    testCase.addStep(step3);
                }
                if (validationRule.getType() === "max") {
                    shouldSkip = false;
                    const widgetTestId = this.getWidgetElementQuery(widget);
                    const length = parseInt(validationRule.getRule()) + 1;
                    const text = Array.from({ length }, () => "a").join("");
                    const step = this.inputSteps(widgetTestId, text);
                    const step2 = this.hideKeyboardStep();
                    const step3 = this.waitForElementRenderStep(validationRule.getErrorMessage(), ASTestCaseQueryBy.text);
                    testCase.addStep(step);
                    testCase.addStep(step2);
                    testCase.addStep(step3);
                }
            });
            if (!shouldSkip) {
                return [testCase];
            }
            return [];
        };
        // MARK: - Helpers
        this.fillDataStepsForWidget = (widget, data) => {
            const steps = [];
            switch (widget.getType()) {
                // Input
                case "ASTextField":
                case "ASRichText":
                case "ASTextField":
                case "ASPasswordTextField":
                    steps.push(this.inputSteps(this.getWidgetElementQuery(widget), data));
                    break;
                // Button
                case "ASButton":
                case "ASCheckBox":
                case "ASSwitch":
                case "ASRadioButton":
                case "ASIconButton":
                case "ASFloatingActionButton":
                case "ASDualIconRowButton":
                case "ASSwipeButton":
                    steps.push(this.tapStep(this.getWidgetElementQuery(widget)));
                    break;
                // Dropdown
                case "ASDropDown":
                case "ASChoiceChips":
                    steps.push(...this.selectDropdownSteps(this.getWidgetElementQuery(widget), data));
                    break;
                // Date picker
                case "ASDatePicker":
                    steps.push(...this.selectDatePickerSteps(this.getWidgetElementQuery(widget), data));
                    break;
                // ASPin
                case "ASPin":
                    steps.push(this.enterPinStep(this.getWidgetElementQuery(widget), data));
                    break;
                // ASSlider
                case "ASSlider":
                    steps.push(this.slideStep(this.getWidgetElementQuery(widget), data));
                    break;
                // Counter
                case "ASCounter":
                    steps.push(this.performCounterAction(this.getWidgetElementQuery(widget), ASTestCaseQueryAction.increaseCounter, data));
                    break;
                default:
                    break;
            }
            return steps;
        };
        this.waitForElementRenderStep = (element, by = ASTestCaseQueryBy.id, type = "widget", description = `Wait for ${element} to render`, optional = false) => {
            const step0 = new ASTestStep_1.ASTestStep();
            step0.setDescription(description);
            step0.setType(by);
            step0.setAction(type === "widget"
                ? ASTestCaseQueryAction.assertVisible
                : ASTestCaseQueryAction.assertScreenVisible);
            step0.setOptional(optional);
            step0.setElement(element);
            return step0;
        };
        this.inputSteps = (element, value, by = ASTestCaseQueryBy.id) => {
            const step = new ASTestStep_1.ASTestStep();
            step.setDescription(`Input ${value} in ${element}`);
            step.setType(by);
            step.setAction(ASTestCaseQueryAction.inputText);
            step.setValue(value);
            step.setElement(element);
            return step;
        };
        this.clearInputSteps = (element, by = ASTestCaseQueryBy.id) => {
            const step = new ASTestStep_1.ASTestStep();
            step.setDescription(`Clear text in ${element}`);
            step.setType(by);
            step.setAction(ASTestCaseQueryAction.eraseText);
            step.setElement(element);
            return step;
        };
        this.tapStep = (element, by = ASTestCaseQueryBy.id) => {
            const step = new ASTestStep_1.ASTestStep();
            step.setDescription(`Tap ${element}`);
            step.setType(by);
            step.setAction(ASTestCaseQueryAction.tapOn);
            step.setElement(element);
            return step;
        };
        this.hideKeyboardStep = () => {
            const step = new ASTestStep_1.ASTestStep();
            step.setDescription(`Hide keyboard`);
            step.setAction(ASTestCaseQueryAction.hideKeyboard);
            return step;
        };
        this.selectDropdownSteps = (element, option) => {
            const step = new ASTestStep_1.ASTestStep();
            step.setDescription(`Select ${element} dropdown`);
            step.setType(ASTestCaseQueryBy.id);
            step.setAction(ASTestCaseQueryAction.selectDropDown);
            step.setElement(element);
            step.setValue(option);
            return [step];
        };
        this.selectDatePickerSteps = (element, option) => {
            const step = new ASTestStep_1.ASTestStep();
            step.setDescription(`Select ${element} dropdown`);
            step.setType(ASTestCaseQueryBy.id);
            step.setAction(ASTestCaseQueryAction.selectDate);
            step.setElement(element);
            step.setValue(option);
            return [step];
        };
        this.enterPinStep = (element, option) => {
            const step = new ASTestStep_1.ASTestStep();
            step.setDescription(`Enter pin ${option} for ${element}`);
            step.setType(ASTestCaseQueryBy.id);
            step.setAction(ASTestCaseQueryAction.enterPin);
            step.setElement(element);
            step.setValue(option);
            return step;
        };
        this.slideStep = (element, option) => {
            const step = new ASTestStep_1.ASTestStep();
            step.setDescription(`Slide ${element} by ${option}`);
            step.setType(ASTestCaseQueryBy.id);
            step.setAction(ASTestCaseQueryAction.slide);
            step.setElement(element);
            step.setValue(option);
            return step;
        };
        this.performCounterAction = (element, action, option = "1") => {
            const step = new ASTestStep_1.ASTestStep();
            step.setDescription(`Set counter ${element} to ${option}`);
            step.setType(ASTestCaseQueryBy.id);
            step.setAction(action);
            step.setElement(element);
            step.setValue(option);
            return step;
        };
        this.widget = widget;
    }
    // MARK: - Mandatory test steps
    // MARK: - Other types
    getWidgetElementQueryPrefix(widget) {
        switch (widget.getType()) {
            case "ASTextField":
                return "view-";
            case "ASPasswordTextField":
                return "view-";
            case "ASButton":
                return "button-";
            case "ASIconButton":
                return "icon-";
            case "ASFloatingActionButton":
                return "button-";
            case "ASDualIconRowButton":
                return "button-";
            case "ASSwipeButton":
                return "swipeButton-";
            case "ASExpandableText":
                return "text-";
            case "ASAppBar":
                return "title-";
            case "ASBadge":
                return "badgeLabel-";
            case "ASDropDown":
                return "dropdown-";
            default:
                return "";
        }
    }
    getWidgetElementQuery(widget) {
        var _a;
        const allProperties = widget.getProperties();
        const prefix = this.getWidgetElementQueryPrefix(widget);
        const widgetTestId = (_a = allProperties["name"]) !== null && _a !== void 0 ? _a : "";
        return `${prefix}${widgetTestId}`;
    }
}
exports.ASWidgetTestCaseGenerator = ASWidgetTestCaseGenerator;
const createStepDataFieldName = (input) => {
    return input
        .replace(/([a-z])([A-Z])/g, "$1_$2") // Add an underscore between lowercase and uppercase letters
        .replace(/(\d+)/g, "_$1") // Add an underscore before numbers
        .toUpperCase(); // Convert the entire string to uppercase
};
exports.createStepDataFieldName = createStepDataFieldName;
const getScreensForEvent = (event) => {
    var _a, _b;
    const screens = [];
    if (event.getEventHandlerType() === "SCREEN") {
        const screen = event.getEventHandler();
        screens.push(screen);
    }
    else if (event.getEventHandlerType() === "WORKFLOW") {
        const eventHandler = event.getEventHandler();
        const nextEvents = (_b = (_a = eventHandler.getEvents) === null || _a === void 0 ? void 0 : _a.call(eventHandler)) !== null && _b !== void 0 ? _b : [];
        for (const nextEvent of nextEvents) {
            screens.push(...(0, exports.getScreensForEvent)(nextEvent));
        }
    }
    else if (event.getEventHandlerType() === "BRANCH") {
        const eventHandler = event.getEventHandler();
        eventHandler.getexpressions().forEach((expression) => {
            const action = expression.getAction();
            const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
            if (action.getType() === "SCREEN") {
                const screenName = action.getValue();
                const screen = Array.from(currentApp.getScreenList()).find((v) => v.getName() === screenName);
                if (screen) {
                    screens.push(screen);
                }
            }
            else if (action.getType() === "WORKFLOW") {
                const workflow = currentApp
                    .getWorkflowMappingList()
                    .getItemByName(action.getValue());
                if (workflow) {
                    const nextEvents = workflow.getEvents();
                    for (const nextEvent of nextEvents) {
                        screens.push(...(0, exports.getScreensForEvent)(nextEvent));
                    }
                }
            }
        });
    }
    return screens;
};
exports.getScreensForEvent = getScreensForEvent;
const getTestEventRequiredFormFields = (input) => {
    const regex = /\$form\.([a-zA-Z0-9_]+)/g;
    const matches = [];
    let match;
    while ((match = regex.exec(input)) !== null) {
        matches.push(match[1]);
    }
    return matches;
};
exports.getTestEventRequiredFormFields = getTestEventRequiredFormFields;
