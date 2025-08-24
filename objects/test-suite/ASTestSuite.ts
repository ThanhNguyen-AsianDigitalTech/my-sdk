import { ASObject } from "../ASObject";
import { ASObjectList } from "../ASObjectList";
import { ASTestSuiteStatus } from "../main/types";
import { ASPreCondition } from "./ASPreCondition";
import { ASTestCase } from "./ASTestCase";
import { v4 as uuidV4 } from "uuid";
import { ASTestCaseQueryAction } from "./ASWidgetTestCaseGenerator";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";

export class ASTestSuite extends ASObject {
  private screenId: string;
  private preconditions: ASObjectList<ASPreCondition> =
    new ASObjectList<ASPreCondition>();
  private testCases: ASObjectList<ASTestCase> = new ASObjectList<ASTestCase>();
  private status: ASTestSuiteStatus;

  constructor() {
    super();
    this.setId(uuidV4());
  }

  public async save(): Promise<void> {
    const payload = this.getPayload();
    const client = await AppStudioSDK.getApiClient();
    await client.callApi("POST", "/test-suites", {
      ...payload,
    });
  }

  public static async getTestSuiteById(id: string) {
    const client = await AppStudioSDK.getApiClient();
    const { data } = await client.callApi("GET", `/test-suites/${id}`);
    return data;
  }

  public static async deleteTestSuiteById(id: string) {
    const client = await AppStudioSDK.getApiClient();
    const { data } = await client.callApi("DELETE", `/test-suites/${id}`);
    return data;
  }

  public getPayload() {
    return {
      id: this.id,
      screenId: this.screenId,
      description: this.description,
      preconditions: this.getPreconditions(),
      testCases: this.getTestCases().map((testcase) => ({
        ...testcase,
        testData: Array.from(testcase.getTestData()).map((testdata) => {
          return {
            ...testdata,
          };
        }),
        steps: Array.from(testcase.getSteps()).map((step) => {
          return {
            ...step,
          };
        }),
      })),
      status: this.getStatus(),
    };
  }

  public setUpPreconditions() {
    // Launch app
    this.addPreCondition(
      ASTestCaseQueryAction.launchApp,
      "Launch the application"
    );

    // Setup precondition to go to the testing screen
    const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
    const firstScreen = currentApp.getScreenList().getFirstScreen();
    if (firstScreen?.getId() === this.screenId) {
      // No need to do anything since it's already the first screen
      return;
    }

    if (firstScreen) {
      const allRelatedTestCases = this.findAllRelatedTestCases();
      allRelatedTestCases.reverse().forEach((tc) => {
        this.addPreCondition(
          ASTestCaseQueryAction.executeTestCase,
          `Execute test case ${tc.tc.getTitle()}`,
          tc.tc.getId()
        );
      });
    }
  }

  public getTestCaseById(id: string) {
    return Array.from(this.testCases).find((v) => v.getId() === id);
  }

  public findAllRelatedTestCases() {
    const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
    const allTestSuites = currentApp.getTestSuites();
    const firstScreen = currentApp.getScreenList().getFirstScreen();
    const queue: {
      screenId: string;
      path: { tc: ASTestCase; suite: ASTestSuite; depth: number }[];
      depth: number;
    }[] = [];
    const visited = new Set<string>();

    queue.push({
      screenId: this.screenId,
      path: [],
      depth: 0,
    });

    while (queue.length > 0) {
      const { screenId, path, depth } = queue.shift()!;
      if (visited.has(screenId)) continue;
      visited.add(screenId);

      // Find all test cases whose steps assert visibility of the target screen
      const matchingTestCases = allTestSuites
        .flatMap((suite) =>
          Array.from(suite.getTestCases()).map((tc) => ({ tc, suite }))
        )
        .filter(({ tc }) => {
          const steps = Array.from(tc.getSteps());
          return steps.some(
            (s) =>
              s.getAction() === ASTestCaseQueryAction.assertScreenVisible &&
              s.getElement() === screenId
          );
        });

      for (const { tc, suite } of matchingTestCases) {
        const newPath = [...path, { tc, suite, depth }];
        // If we reach the first screen, return the path immediately (shortest path)
        if (suite.screenId === firstScreen?.getId()) {
          return newPath;
        }
        // Otherwise, continue searching
        queue.push({
          screenId: suite.screenId,
          path: newPath,
          depth: depth + 1,
        });
      }
    }

    // If no path found, return empty array
    return [];
  }

  public getStatus = () => {
    return this.status;
  };

  public setStatus = (status: ASTestSuiteStatus) => {
    this.status = status;
  };

  public setScreenId = (id: string) => {
    this.screenId = id;
  };

  public getScreenId = () => {
    return this.screenId;
  };

  public getPreconditions = () => {
    return Array.from(this.preconditions).map((p) => p);
  };

  public addPreCondition = (
    action: string,
    description: string,
    testCaseId?: string
  ): ASPreCondition => {
    const preCondition = new ASPreCondition();
    preCondition.setAction(action);
    preCondition.setDescription(description);
    testCaseId && preCondition.setTestCaseId(testCaseId);

    this.preconditions.addItem(preCondition);

    return preCondition;
  };

  public addTestCase = (testcase: ASTestCase) => {
    this.testCases.addItem(testcase);

    return testcase;
  };

  public getTestCases = () => {
    return Array.from(this.testCases).map((ts) => ts);
  };
}
