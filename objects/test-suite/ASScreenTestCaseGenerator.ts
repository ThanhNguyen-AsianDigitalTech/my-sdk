import { ASEvent } from "../ASEvent";
import { ASScreen } from "../ASScreen";
import { ASWidget } from "../ASWidget";
import { ASTestCase } from "./ASTestCase";
import { ASTestStep } from "./ASTestStep";
import {
  ASTestCaseQueryAction,
  ASTestCaseQueryBy,
  createStepDataFieldName,
  getScreensForEvent,
  getTestEventRequiredFormFields,
} from "./ASWidgetTestCaseGenerator";

export class ASScreenTestCaseGenerator {
  private screen: ASScreen;

  constructor(screen: ASScreen) {
    this.screen = screen;
  }

  public generateTestCaseDefinition = () => {
    // Widget test cases
    const widgets = Array.from(this.screen.getWidgetList()).map(
      (widget) => widget
    );
    widgets.forEach((widget) => {
      widget.generateTestCaseDefinition();
    });
    // Screen event test cases
    const screenEvents = this.screen.getEvents();
    screenEvents.forEach((event) => {
      const eventTestCases = this.generateEventTestCases(event);
      eventTestCases.forEach((eventTestCase) => {
        this.screen.getTestSuite().addTestCase(eventTestCase);
      });
    });
  };

  private generateEventTestCases = (event: ASEvent) => {
    const nextDestinationScreens: ASScreen[] = getScreensForEvent(event);
    const testCases: ASTestCase[] = [];
    nextDestinationScreens.forEach((nextDestinationScreen) => {
      const testCase: ASTestCase = new ASTestCase();
      testCase.setTitle(
        `Test event ${event.getEvent()} in screen ${this.screen.getName()} should navigate to ${nextDestinationScreen.getName()}`
      );
      testCase.setScreenId(this.screen.getId());
      testCase.setType("ASScreen");
      const eventDataMapping = event.getDataMapping();
      const eventRequiredFields: string[] = getTestEventRequiredFormFields(
        JSON.stringify(eventDataMapping)
      );

      if (eventRequiredFields.length > 0) {
        // Need further test steps to fill in required fields
        const requiredWidgets = eventRequiredFields
          .map((field) => {
            return this.screen.getWidgetList().getItemByName(field);
          })
          .filter((w) => w !== undefined) as ASWidget[];

        // Steps to fill data in the required widgets
        requiredWidgets.forEach((requiredWidget) => {
          const dataKey = createStepDataFieldName(requiredWidget.getName());
          // TO-DO: Add steps to get valid value from AI service
          const testDataValue = "";
          testCase.addTestData(dataKey, "string", testDataValue);
        });
      }

      if (nextDestinationScreen) {
        testCase.addStep(
          this.waitForScreenRenderStep(
            nextDestinationScreen.getId(),
            ASTestCaseQueryBy.id,
            `Wait for screen ${nextDestinationScreen.getName()} to render`
          )
        );
        testCases.push(testCase);
      }
    });
    return testCases;
  };

  private waitForScreenRenderStep = (
    element: string,
    by: ASTestCaseQueryBy = ASTestCaseQueryBy.id,
    description: string = `Wait for screen ${element} to render`
  ) => {
    const step0 = new ASTestStep();
    step0.setDescription(description);
    step0.setType(by);
    step0.setAction(ASTestCaseQueryAction.assertScreenVisible);
    step0.setOptional(true);
    step0.setElement(element);
    return step0;
  };
}
