import { ASEvent } from "../ASEvent";
import { ASWidget } from "../ASWidget";
import { ASTestCase } from "./ASTestCase";
import { ASScreen } from "../ASScreen";
export declare enum ASTestCaseQueryBy {
    id = "id",
    text = "text",
    type = "type"
}
export declare enum ASTestCaseQueryAction {
    assertVisible = "assertVisible",
    assertScreenVisible = "assertScreenVisible",
    assertScreenNotVisible = "assertScreenNotVisible",
    assertNotVisible = "assertNotVisible",
    assertTrue = "assertTrue",
    back = "back",
    copyTextFrom = "copyTextFrom",
    eraseText = "eraseText",
    extendedWaitUntil = "extendedWaitUntil",
    hideKeyboard = "hideKeyboard",
    inputText = "inputText",
    killApp = "killApp",
    launchApp = "launchApp",
    openLink = "openLink",
    pressKey = "pressKey",
    pasteText = "pasteText",
    repeat = "repeat",
    retry = "retry",
    scroll = "scroll",
    swipe = "swipe",
    tapOn = "tapOn",
    doubleTapOn = "doubleTapOn",
    longPressOn = "longPressOn",
    takeScreenshot = "takeScreenshot",
    startRecording = "startRecording",
    stopRecording = "stopRecording",
    waitForAnimationToEnd = "waitForAnimationToEnd",
    scrollUntilVisible = "scrollUntilVisible",
    selectDate = "selectDate",
    selectDropDown = "selectDropDown",
    enterPin = "enterPin",
    increaseCounter = "increaseCounter",
    decreaseCounter = "decreaseCounter",
    slide = "slide",
    executeTestCase = "executeTestCase",
    searchTextInDropDown = "searchTextInDropDown"
}
export declare class ASWidgetTestCaseGenerator {
    private widget;
    constructor(widget: ASWidget);
    generateTestCases: () => ASTestCase[];
    private isWidgetTypeSupported;
    private getWidgetElementQueryPrefix;
    private getWidgetElementQuery;
    private generateAssertVisibleTestCase;
    private generateLabelMandatoryTestCases;
    private generateInputMandatoryTestCases;
    private generatePinMandatoryTestCases;
    private generateSliderMandatoryTestCases;
    private generateCounterMandatoryTestCases;
    private generateButtonMandatoryTestCases;
    private generateDropdownMandatoryTestCases;
    private generateDatePickerMandatoryTestCases;
    private generateEventsTestCases;
    private generateEventTestCases;
    private generateValidationRuleTestCases;
    private fillDataStepsForWidget;
    private waitForElementRenderStep;
    private inputSteps;
    private clearInputSteps;
    private tapStep;
    private hideKeyboardStep;
    private selectDropdownSteps;
    private selectDatePickerSteps;
    private enterPinStep;
    private slideStep;
    private performCounterAction;
}
export declare const createStepDataFieldName: (input: string) => string;
export declare const getScreensForEvent: (event: ASEvent) => ASScreen[];
export declare const getTestEventRequiredFormFields: (input: string) => string[];
