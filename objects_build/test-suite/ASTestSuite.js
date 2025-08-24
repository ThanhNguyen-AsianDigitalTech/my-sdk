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
exports.ASTestSuite = void 0;
const ASObject_1 = require("../ASObject");
const ASObjectList_1 = require("../ASObjectList");
const ASPreCondition_1 = require("./ASPreCondition");
const uuid_1 = require("uuid");
const ASWidgetTestCaseGenerator_1 = require("./ASWidgetTestCaseGenerator");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
class ASTestSuite extends ASObject_1.ASObject {
    constructor() {
        super();
        this.preconditions = new ASObjectList_1.ASObjectList();
        this.testCases = new ASObjectList_1.ASObjectList();
        this.getStatus = () => {
            return this.status;
        };
        this.setStatus = (status) => {
            this.status = status;
        };
        this.setScreenId = (id) => {
            this.screenId = id;
        };
        this.getScreenId = () => {
            return this.screenId;
        };
        this.getPreconditions = () => {
            return Array.from(this.preconditions).map((p) => p);
        };
        this.addPreCondition = (action, description, testCaseId) => {
            const preCondition = new ASPreCondition_1.ASPreCondition();
            preCondition.setAction(action);
            preCondition.setDescription(description);
            testCaseId && preCondition.setTestCaseId(testCaseId);
            this.preconditions.addItem(preCondition);
            return preCondition;
        };
        this.addTestCase = (testcase) => {
            this.testCases.addItem(testcase);
            return testcase;
        };
        this.getTestCases = () => {
            return Array.from(this.testCases).map((ts) => ts);
        };
        this.setId((0, uuid_1.v4)());
    }
    save() {
        return __awaiter(this, void 0, void 0, function* () {
            const payload = this.getPayload();
            const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
            yield client.callApi("POST", "/test-suites", Object.assign({}, payload));
        });
    }
    static getTestSuiteById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
            const { data } = yield client.callApi("GET", `/test-suites/${id}`);
            return data;
        });
    }
    static deleteTestSuiteById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
            const { data } = yield client.callApi("DELETE", `/test-suites/${id}`);
            return data;
        });
    }
    getPayload() {
        return {
            id: this.id,
            screenId: this.screenId,
            description: this.description,
            preconditions: this.getPreconditions(),
            testCases: this.getTestCases().map((testcase) => (Object.assign(Object.assign({}, testcase), { testData: Array.from(testcase.getTestData()).map((testdata) => {
                    return Object.assign({}, testdata);
                }), steps: Array.from(testcase.getSteps()).map((step) => {
                    return Object.assign({}, step);
                }) }))),
            status: this.getStatus(),
        };
    }
    setUpPreconditions() {
        // Launch app
        this.addPreCondition(ASWidgetTestCaseGenerator_1.ASTestCaseQueryAction.launchApp, "Launch the application");
        // Setup precondition to go to the testing screen
        const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
        const firstScreen = currentApp.getScreenList().getFirstScreen();
        if ((firstScreen === null || firstScreen === void 0 ? void 0 : firstScreen.getId()) === this.screenId) {
            // No need to do anything since it's already the first screen
            return;
        }
        if (firstScreen) {
            const allRelatedTestCases = this.findAllRelatedTestCases();
            allRelatedTestCases.reverse().forEach((tc) => {
                this.addPreCondition(ASWidgetTestCaseGenerator_1.ASTestCaseQueryAction.executeTestCase, `Execute test case ${tc.tc.getTitle()}`, tc.tc.getId());
            });
        }
    }
    getTestCaseById(id) {
        return Array.from(this.testCases).find((v) => v.getId() === id);
    }
    findAllRelatedTestCases() {
        const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
        const allTestSuites = currentApp.getTestSuites();
        const firstScreen = currentApp.getScreenList().getFirstScreen();
        const queue = [];
        const visited = new Set();
        queue.push({
            screenId: this.screenId,
            path: [],
            depth: 0,
        });
        while (queue.length > 0) {
            const { screenId, path, depth } = queue.shift();
            if (visited.has(screenId))
                continue;
            visited.add(screenId);
            // Find all test cases whose steps assert visibility of the target screen
            const matchingTestCases = allTestSuites
                .flatMap((suite) => Array.from(suite.getTestCases()).map((tc) => ({ tc, suite })))
                .filter(({ tc }) => {
                const steps = Array.from(tc.getSteps());
                return steps.some((s) => s.getAction() === ASWidgetTestCaseGenerator_1.ASTestCaseQueryAction.assertScreenVisible &&
                    s.getElement() === screenId);
            });
            for (const { tc, suite } of matchingTestCases) {
                const newPath = [...path, { tc, suite, depth }];
                // If we reach the first screen, return the path immediately (shortest path)
                if (suite.screenId === (firstScreen === null || firstScreen === void 0 ? void 0 : firstScreen.getId())) {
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
}
exports.ASTestSuite = ASTestSuite;
