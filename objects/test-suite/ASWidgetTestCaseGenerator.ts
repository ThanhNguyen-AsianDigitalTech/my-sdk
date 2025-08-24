/* eslint-disable no-unused-vars */
import { ASEvent } from "../ASEvent";
import { ASWidget } from "../ASWidget";
import { ASTestCase } from "./ASTestCase";
import { ASTestStep } from "./ASTestStep";
import { ASScreen } from "../ASScreen";
import { ASAppWorkflow } from "../ASAppWorkflow";
import { ASBranch } from "../ASBranch";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";

export enum ASTestCaseQueryBy {
  id = "id",
  text = "text",
  type = "type",
}

export enum ASTestCaseQueryAction {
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
  searchTextInDropDown = "searchTextInDropDown",
}

export class ASWidgetTestCaseGenerator {
  private widget: ASWidget;

  constructor(widget: ASWidget) {
    this.widget = widget;
  }

  public generateTestCases = () => {
    if (!this.isWidgetTypeSupported(this.widget.getType())) {
      return [];
    }
    const testCases: ASTestCase[] = [];
    const mandatoryTestCases: ASTestCase[] = [];
    switch (this.widget.getType()) {
      // Input
      case "ASTextField":
      case "ASRichText":
      case "ASTextField":
      case "ASPasswordTextField":
        mandatoryTestCases.push(...this.generateInputMandatoryTestCases());
        mandatoryTestCases.push(
          ...this.generateValidationRuleTestCases(this.widget)
        );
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

  private isWidgetTypeSupported = (widgetType: string) => {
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

  // MARK: - Mandatory test steps

  // MARK: - Other types

  private getWidgetElementQueryPrefix(widget: ASWidget) {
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

  private getWidgetElementQuery(widget: ASWidget) {
    const allProperties = widget.getProperties();
    const prefix = this.getWidgetElementQueryPrefix(widget);
    const widgetTestId = (allProperties["name"] as string) ?? "";
    return `${prefix}${widgetTestId}`;
  }

  private generateAssertVisibleTestCase = () => {
    const testCase = new ASTestCase();
    testCase.setTitle(`Test ${this.widget.getName()}`);
    testCase.setDescription(
      `This test case checks if the ${this.widget.getName()} works correctly.`
    );
    testCase.setWidgetId(this.widget.getId());
    testCase.setScreenId(this.widget.getScreenRef().getId());
    testCase.setType(this.widget.getType());
    const widgetTestId = this.getWidgetElementQuery(this.widget);

    const step = this.waitForElementRenderStep(widgetTestId);
    testCase.addStep(step);

    return [testCase];
  };

  // MARK: - Label types

  private generateLabelMandatoryTestCases = () => {
    const testCase = new ASTestCase();
    testCase.setTitle(`Test ${this.widget.getName()} label`);
    testCase.setDescription(
      `This test case checks if the ${this.widget.getName()} label works correctly.`
    );
    testCase.setWidgetId(this.widget.getId());
    testCase.setScreenId(this.widget.getScreenRef().getId());
    testCase.setType(this.widget.getType());
    const widgetTestId = this.getWidgetElementQuery(this.widget);

    const step = this.waitForElementRenderStep(widgetTestId);
    testCase.addStep(step);

    return [testCase];
  };

  // MARK: - Input types

  private generateInputMandatoryTestCases = () => {
    const testCase = new ASTestCase();
    testCase.setTitle(`Test ${this.widget.getName()} input`);
    testCase.setDescription(
      `This test case checks if the ${this.widget.getName()} input works correctly.`
    );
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
    const step2 = this.waitForElementRenderStep(
      validTextValue,
      ASTestCaseQueryBy.text
    );

    // Clear text
    const step3 = this.clearInputSteps(widgetTestId);

    // Type long text
    const step4 = this.inputSteps(
      widgetTestId,
      Array.from({ length: 100 }, () => "a").join("")
    );

    // Clear text
    const step5 = this.clearInputSteps(widgetTestId);

    // Type special characters text
    const step6 = this.inputSteps(
      widgetTestId,
      "`~!@#$%^&*()-_=+[{]}\\|;:'\",<.>/?"
    );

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

  private generatePinMandatoryTestCases = () => {
    const testCase = new ASTestCase();
    testCase.setTitle(`Test ${this.widget.getName()} pin input`);
    testCase.setDescription(
      `This test case checks if the ${this.widget.getName()} pin input works correctly.`
    );
    testCase.setWidgetId(this.widget.getId());
    testCase.setScreenId(this.widget.getScreenRef().getId());
    testCase.setType(this.widget.getType());
    const allProperties = this.widget.getProperties();
    const pinLength = (allProperties["pinLength"] as string) ?? "10";
    const widgetTestId = this.getWidgetElementQuery(this.widget);

    // Assert visible
    const step0 = this.waitForElementRenderStep(widgetTestId);
    testCase.addStep(step0);

    // Tap on pin field
    const step1 = this.enterPinStep(
      widgetTestId,
      Array(pinLength).fill("1").join("")
    );
    testCase.addStep(step0);
    testCase.addStep(step1);

    return [testCase];
  };

  // Slider

  private generateSliderMandatoryTestCases = () => {
    const testCase = new ASTestCase();
    testCase.setTitle(`Test ${this.widget.getName()} slider input`);
    testCase.setDescription(
      `This test case checks if the ${this.widget.getName()} slider input works correctly.`
    );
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

  private generateCounterMandatoryTestCases = () => {
    const testCase = new ASTestCase();
    testCase.setTitle(`Test ${this.widget.getName()} counter input`);
    testCase.setDescription(
      `This test case checks if the ${this.widget.getName()} counter input works correctly.`
    );
    testCase.setWidgetId(this.widget.getId());
    testCase.setScreenId(this.widget.getScreenRef().getId());
    testCase.setType(this.widget.getType());
    const widgetTestId = this.getWidgetElementQuery(this.widget);

    // Assert visible
    const step0 = this.waitForElementRenderStep(widgetTestId);
    testCase.addStep(step0);

    // Perform increase counter
    const step1 = this.performCounterAction(
      widgetTestId,
      ASTestCaseQueryAction.increaseCounter
    );
    const step2 = this.performCounterAction(
      widgetTestId,
      ASTestCaseQueryAction.decreaseCounter
    );
    testCase.addStep(step0);
    testCase.addStep(step1);
    testCase.addStep(step2);

    return [testCase];
  };

  // MARK: - Button types

  private generateButtonMandatoryTestCases = () => {
    const testCase = new ASTestCase();
    testCase.setTitle(`Test ${this.widget.getName()} button`);
    testCase.setDescription(
      `This test case checks if the ${this.widget.getName()} button works correctly.`
    );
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

  private generateDropdownMandatoryTestCases = () => {
    const testCase = new ASTestCase();
    testCase.setTitle(`Test ${this.widget.getName()} dropdown`);
    testCase.setDescription(
      `This test case checks if the ${this.widget.getName()} dropdown works correctly.`
    );
    testCase.setWidgetId(this.widget.getId());
    testCase.setScreenId(this.widget.getScreenRef().getId());
    testCase.setType(this.widget.getType());
    const widgetTestId = this.getWidgetElementQuery(this.widget);

    // Assert visible
    const step0 = this.waitForElementRenderStep(widgetTestId);
    testCase.addStep(step0);

    // Show dropdown
    const allProperties = this.widget.getProperties();
    const options = allProperties["options"] as {
      value: string;
      label: string;
    }[];
    const firstOption = options?.[0]?.label ?? "";
    const steps = this.selectDropdownSteps(widgetTestId, firstOption);
    steps.forEach((s) => {
      testCase.addStep(s);
    });

    return [testCase];
  };

  // Date Picker

  private generateDatePickerMandatoryTestCases = () => {
    const testCase = new ASTestCase();
    testCase.setTitle(`Test ${this.widget.getName()} picker`);
    testCase.setDescription(
      `This test case checks if the ${this.widget.getName()} picker works correctly.`
    );
    testCase.setWidgetId(this.widget.getId());
    testCase.setScreenId(this.widget.getScreenRef().getId());
    testCase.setType(this.widget.getType());
    const widgetTestId = this.getWidgetElementQuery(this.widget);

    // Assert visible
    const step0 = this.waitForElementRenderStep(widgetTestId);
    testCase.addStep(step0);

    // Show date picker
    const steps = this.selectDatePickerSteps(
      widgetTestId,
      new Date().toDateString()
    );
    steps.forEach((s) => {
      testCase.addStep(s);
    });

    return [testCase];
  };

  private generateEventsTestCases = () => {
    const testCases: ASTestCase[] = [];
    this.widget.getEvents().forEach((event) => {
      const eventType = event.getEvent();
      if (eventType === "onPress") {
        testCases.push(...this.generateEventTestCases(event));
      }
    });
    return testCases;
  };

  // MARK: - Event test cases

  private generateEventTestCases = (event: ASEvent) => {
    const nextDestinationScreens: ASScreen[] = getScreensForEvent(event);
    const testCases: ASTestCase[] = [];
    nextDestinationScreens.forEach((nextDestinationScreen) => {
      const testCase: ASTestCase = new ASTestCase();
      testCase.setTitle(
        `Test navigation event for widget ${this.widget.getName()} with event ${event.getEvent()} in screen ${this.widget
          .getScreenRef()
          .getName()} should navigate to ${nextDestinationScreen.getName()}`
      );
      testCase.setWidgetId(this.widget.getId());
      testCase.setScreenId(this.widget.getScreenRef().getId());
      testCase.setType(this.widget.getType());
      const eventDataMapping = event.getDataMapping();
      const eventRequiredFields: string[] = getTestEventRequiredFormFields(
        JSON.stringify(eventDataMapping)
      );

      if (eventRequiredFields.length > 0) {
        // Need further test steps to fill in required fields
        const requiredWidgets = eventRequiredFields
          .map((field) => {
            return this.widget
              .getScreenRef()
              .getWidgetList()
              .getItemByName(field);
          })
          .filter((w) => w !== undefined) as ASWidget[];

        // Steps to fill data in the required widgets
        requiredWidgets.forEach((requiredWidget) => {
          const dataKey = createStepDataFieldName(requiredWidget.getName());
          // TO-DO: Add steps to get valid value from AI service
          const testDataValue = "";
          testCase.addTestData(dataKey, "string", testDataValue);
          const steps = this.fillDataStepsForWidget(
            requiredWidget,
            testDataValue
          );
          steps.forEach((step) => {
            testCase.addStep(step);
          });
        });
      }

      const widgetTestId = this.getWidgetElementQuery(this.widget);
      const step = this.tapStep(widgetTestId);
      testCase.addStep(step);
      if (nextDestinationScreen) {
        testCase.addStep(
          this.waitForElementRenderStep(
            nextDestinationScreen.getId(),
            ASTestCaseQueryBy.id,
            "screen",
            `Wait for screen ${nextDestinationScreen.getName()} to render`,
            true
          )
        );
        testCases.push(testCase);
      }
    });
    return testCases;
  };

  // MARK: - Validation rules test cases

  private generateValidationRuleTestCases = (widget: ASWidget) => {
    const validationRules = widget.getValidations();
    const testCase = new ASTestCase();
    testCase.setTitle(`Test ${widget.getName()} validation rules`);
    testCase.setDescription(
      `This test case checks if the ${widget.getName()} input works with validation rules.`
    );
    testCase.setWidgetId(widget.getId());
    testCase.setType(widget.getType());
    testCase.setScreenId(widget.getScreenRef().getId());
    let shouldSkip = true;
    validationRules.forEach((validationRule) => {
      if (validationRule.getType() === "min") {
        shouldSkip = false;
        const widgetTestId = this.getWidgetElementQuery(widget);
        const length = parseInt(validationRule.getRule() as string) - 1;
        const text = Array.from({ length }, () => "a").join("");

        const step = this.inputSteps(widgetTestId, text);
        const step2 = this.hideKeyboardStep();
        const step3 = this.waitForElementRenderStep(
          validationRule.getErrorMessage(),
          ASTestCaseQueryBy.text
        );
        testCase.addStep(step);
        testCase.addStep(step2);
        testCase.addStep(step3);
      }

      if (validationRule.getType() === "max") {
        shouldSkip = false;
        const widgetTestId = this.getWidgetElementQuery(widget);
        const length = parseInt(validationRule.getRule() as string) + 1;
        const text = Array.from({ length }, () => "a").join("");

        const step = this.inputSteps(widgetTestId, text);
        const step2 = this.hideKeyboardStep();
        const step3 = this.waitForElementRenderStep(
          validationRule.getErrorMessage(),
          ASTestCaseQueryBy.text
        );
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

  private fillDataStepsForWidget = (widget: ASWidget, data: string) => {
    const steps: ASTestStep[] = [];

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
        steps.push(
          ...this.selectDropdownSteps(this.getWidgetElementQuery(widget), data)
        );
        break;

      // Date picker
      case "ASDatePicker":
        steps.push(
          ...this.selectDatePickerSteps(
            this.getWidgetElementQuery(widget),
            data
          )
        );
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
        steps.push(
          this.performCounterAction(
            this.getWidgetElementQuery(widget),
            ASTestCaseQueryAction.increaseCounter,
            data
          )
        );
        break;
      default:
        break;
    }
    return steps;
  };

  private waitForElementRenderStep = (
    element: string,
    by: ASTestCaseQueryBy = ASTestCaseQueryBy.id,
    type: "screen" | "widget" = "widget",
    description: string = `Wait for ${element} to render`,
    optional: boolean = false
  ) => {
    const step0 = new ASTestStep();
    step0.setDescription(description);
    step0.setType(by);
    step0.setAction(
      type === "widget"
        ? ASTestCaseQueryAction.assertVisible
        : ASTestCaseQueryAction.assertScreenVisible
    );
    step0.setOptional(optional);
    step0.setElement(element);
    return step0;
  };

  private inputSteps = (
    element: string,
    value: string,
    by: ASTestCaseQueryBy = ASTestCaseQueryBy.id
  ) => {
    const step = new ASTestStep();
    step.setDescription(`Input ${value} in ${element}`);
    step.setType(by);
    step.setAction(ASTestCaseQueryAction.inputText);
    step.setValue(value);
    step.setElement(element);
    return step;
  };

  private clearInputSteps = (
    element: string,
    by: ASTestCaseQueryBy = ASTestCaseQueryBy.id
  ) => {
    const step = new ASTestStep();
    step.setDescription(`Clear text in ${element}`);
    step.setType(by);
    step.setAction(ASTestCaseQueryAction.eraseText);
    step.setElement(element);
    return step;
  };

  private tapStep = (
    element: string,
    by: ASTestCaseQueryBy = ASTestCaseQueryBy.id
  ) => {
    const step = new ASTestStep();
    step.setDescription(`Tap ${element}`);
    step.setType(by);
    step.setAction(ASTestCaseQueryAction.tapOn);
    step.setElement(element);
    return step;
  };

  private hideKeyboardStep = () => {
    const step = new ASTestStep();
    step.setDescription(`Hide keyboard`);
    step.setAction(ASTestCaseQueryAction.hideKeyboard);
    return step;
  };

  private selectDropdownSteps = (element: string, option: string) => {
    const step = new ASTestStep();
    step.setDescription(`Select ${element} dropdown`);
    step.setType(ASTestCaseQueryBy.id);
    step.setAction(ASTestCaseQueryAction.selectDropDown);
    step.setElement(element);
    step.setValue(option);

    return [step];
  };

  private selectDatePickerSteps = (element: string, option: string) => {
    const step = new ASTestStep();
    step.setDescription(`Select ${element} dropdown`);
    step.setType(ASTestCaseQueryBy.id);
    step.setAction(ASTestCaseQueryAction.selectDate);
    step.setElement(element);
    step.setValue(option);
    return [step];
  };

  private enterPinStep = (element: string, option: string) => {
    const step = new ASTestStep();
    step.setDescription(`Enter pin ${option} for ${element}`);
    step.setType(ASTestCaseQueryBy.id);
    step.setAction(ASTestCaseQueryAction.enterPin);
    step.setElement(element);
    step.setValue(option);
    return step;
  };

  private slideStep = (element: string, option: string) => {
    const step = new ASTestStep();
    step.setDescription(`Slide ${element} by ${option}`);
    step.setType(ASTestCaseQueryBy.id);
    step.setAction(ASTestCaseQueryAction.slide);
    step.setElement(element);
    step.setValue(option);
    return step;
  };

  private performCounterAction = (
    element: string,
    action:
      | ASTestCaseQueryAction.increaseCounter
      | ASTestCaseQueryAction.decreaseCounter,
    option: string = "1"
  ) => {
    const step = new ASTestStep();
    step.setDescription(`Set counter ${element} to ${option}`);
    step.setType(ASTestCaseQueryBy.id);
    step.setAction(action);
    step.setElement(element);
    step.setValue(option);
    return step;
  };
}

export const createStepDataFieldName = (input: string): string => {
  return input
    .replace(/([a-z])([A-Z])/g, "$1_$2") // Add an underscore between lowercase and uppercase letters
    .replace(/(\d+)/g, "_$1") // Add an underscore before numbers
    .toUpperCase(); // Convert the entire string to uppercase
};

export const getScreensForEvent = (event: ASEvent): ASScreen[] => {
  const screens: ASScreen[] = [];

  if (event.getEventHandlerType() === "SCREEN") {
    const screen = event.getEventHandler() as unknown as ASScreen;
    screens.push(screen);
  } else if (event.getEventHandlerType() === "WORKFLOW") {
    const eventHandler = event.getEventHandler() as ASAppWorkflow;
    const nextEvents = eventHandler.getEvents?.() ?? [];
    for (const nextEvent of nextEvents) {
      screens.push(...getScreensForEvent(nextEvent));
    }
  } else if (event.getEventHandlerType() === "BRANCH") {
    const eventHandler = event.getEventHandler() as ASBranch;
    eventHandler.getexpressions().forEach((expression) => {
      const action = expression.getAction();
      const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
      if (action.getType() === "SCREEN") {
        const screenName = action.getValue();
        const screen = Array.from(currentApp.getScreenList()).find(
          (v) => v.getName() === screenName
        );
        if (screen) {
          screens.push(screen);
        }
      } else if (action.getType() === "WORKFLOW") {
        const workflow = currentApp
          .getWorkflowMappingList()
          .getItemByName(action.getValue());
        if (workflow) {
          const nextEvents = workflow.getEvents();
          for (const nextEvent of nextEvents) {
            screens.push(...getScreensForEvent(nextEvent));
          }
        }
      }
    });
  }

  return screens;
};

export const getTestEventRequiredFormFields = (input: string): string[] => {
  const regex = /\$form\.([a-zA-Z0-9_]+)/g;
  const matches: string[] = [];
  let match;

  while ((match = regex.exec(input)) !== null) {
    matches.push(match[1]);
  }

  return matches;
};
