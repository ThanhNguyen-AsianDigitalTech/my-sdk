import { ASObject } from "../ASObject";
import { ASObjectList } from "../ASObjectList";
import { ASWidget } from "../ASWidget";
import { ASTestSuiteStatus } from "../main/types";
import { ASTestCaseReport } from "./ASTestCaseReport";
import { ASTestData } from "./ASTestData";
import { ASTestStep } from "./ASTestStep";
import { ASWidgetTestCaseGenerator } from "./ASWidgetTestCaseGenerator";
import { v4 as uuidV4 } from "uuid";

export class ASTestCase extends ASObject {
  private title: string;
  private testData: ASObjectList<ASTestData> = new ASObjectList<ASTestData>();
  private widgetId: string;
  private screenId: string;
  private steps: ASObjectList<ASTestStep> = new ASObjectList<ASTestStep>();
  private testReport: ASTestCaseReport;
  private displayTcId: string;
  // If testing for screen (screenId not empty and widgetId is empty) → type is ASScreen
  // If testing for widget (widgetId not empty and screenId is not empty → type is widget's type (ASText, ASButton, …)
  private type: string;

  constructor() {
    super();
    this.setId(uuidV4());
    this.setDisplayTcId(this.generateDisplayTCID());
  }

  public setScreenId(id: string): void {
    this.screenId = id;
  }

  public getScreenId() {
    return this.screenId;
  }

  public setType(type: string): void {
    this.type = type;
  }

  public getType() {
    return this.type;
  }

  public getDisplayTcId = () => {
    return this.displayTcId;
  };

  public setDisplayTcId(id: string): void {
    this.displayTcId = id;
  }

  public setTitle = (title: string): void => {
    this.title = title;
  };

  public getTitle = (): string => {
    return this.title;
  };

  public addTestData = (name: string, type: string, value: string) => {
    const testData = new ASTestData();
    testData.setName(name);
    testData.setType(type);
    testData.setValue(value);

    this.testData.addItem(testData);
  };

  public getTestData = () => {
    return this.testData;
  };

  public setWidgetId = (widgetId: string) => {
    this.widgetId = widgetId;
  };

  public getWidgetId = () => {
    return this.widgetId;
  };

  public setTestReport = (status: ASTestSuiteStatus, error: string) => {
    const testReport = new ASTestCaseReport();
    testReport.setStatus(status);
    testReport.setErrorDescription(error);

    this.testReport = testReport;
    return testReport;
  };

  public getTestReport = () => {
    return this.testReport;
  };

  public addStep = (step: ASTestStep) => {
    this.steps.addItem(step);
  };

  public getSteps = () => {
    return this.steps;
  };

  static createTestCasesForWidget = (widget: ASWidget) => {
    const generator = new ASWidgetTestCaseGenerator(widget);
    return generator.generateTestCases();
  };

  private generateDisplayTCID(): string {
    const randomNumber = Math.floor(Math.random() * 10000); // 0 to 99999
    const paddedNumber = randomNumber.toString().padStart(4, "0"); // ensures 5 digits
    return `TC${paddedNumber}`;
  }
}
