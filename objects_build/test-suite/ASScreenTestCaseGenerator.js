"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASScreenTestCaseGenerator = void 0;
const ASTestCase_1 = require("./ASTestCase");
const ASTestStep_1 = require("./ASTestStep");
const ASWidgetTestCaseGenerator_1 = require("./ASWidgetTestCaseGenerator");
class ASScreenTestCaseGenerator {
    constructor(screen) {
        this.generateTestCaseDefinition = () => {
            // Widget test cases
            const widgets = Array.from(this.screen.getWidgetList()).map((widget) => widget);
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
        this.generateEventTestCases = (event) => {
            const nextDestinationScreens = (0, ASWidgetTestCaseGenerator_1.getScreensForEvent)(event);
            const testCases = [];
            nextDestinationScreens.forEach((nextDestinationScreen) => {
                const testCase = new ASTestCase_1.ASTestCase();
                testCase.setTitle(`Test event ${event.getEvent()} in screen ${this.screen.getName()} should navigate to ${nextDestinationScreen.getName()}`);
                testCase.setScreenId(this.screen.getId());
                testCase.setType("ASScreen");
                const eventDataMapping = event.getDataMapping();
                const eventRequiredFields = (0, ASWidgetTestCaseGenerator_1.getTestEventRequiredFormFields)(JSON.stringify(eventDataMapping));
                if (eventRequiredFields.length > 0) {
                    // Need further test steps to fill in required fields
                    const requiredWidgets = eventRequiredFields
                        .map((field) => {
                        return this.screen.getWidgetList().getItemByName(field);
                    })
                        .filter((w) => w !== undefined);
                    // Steps to fill data in the required widgets
                    requiredWidgets.forEach((requiredWidget) => {
                        const dataKey = (0, ASWidgetTestCaseGenerator_1.createStepDataFieldName)(requiredWidget.getName());
                        // TO-DO: Add steps to get valid value from AI service
                        const testDataValue = "";
                        testCase.addTestData(dataKey, "string", testDataValue);
                    });
                }
                if (nextDestinationScreen) {
                    testCase.addStep(this.waitForScreenRenderStep(nextDestinationScreen.getId(), ASWidgetTestCaseGenerator_1.ASTestCaseQueryBy.id, `Wait for screen ${nextDestinationScreen.getName()} to render`));
                    testCases.push(testCase);
                }
            });
            return testCases;
        };
        this.waitForScreenRenderStep = (element, by = ASWidgetTestCaseGenerator_1.ASTestCaseQueryBy.id, description = `Wait for screen ${element} to render`) => {
            const step0 = new ASTestStep_1.ASTestStep();
            step0.setDescription(description);
            step0.setType(by);
            step0.setAction(ASWidgetTestCaseGenerator_1.ASTestCaseQueryAction.assertScreenVisible);
            step0.setOptional(true);
            step0.setElement(element);
            return step0;
        };
        this.screen = screen;
    }
}
exports.ASScreenTestCaseGenerator = ASScreenTestCaseGenerator;
