"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASTestCase = void 0;
const ASObject_1 = require("../ASObject");
const ASObjectList_1 = require("../ASObjectList");
const ASTestCaseReport_1 = require("./ASTestCaseReport");
const ASTestData_1 = require("./ASTestData");
const ASWidgetTestCaseGenerator_1 = require("./ASWidgetTestCaseGenerator");
const uuid_1 = require("uuid");
class ASTestCase extends ASObject_1.ASObject {
    constructor() {
        super();
        this.testData = new ASObjectList_1.ASObjectList();
        this.steps = new ASObjectList_1.ASObjectList();
        this.getDisplayTcId = () => {
            return this.displayTcId;
        };
        this.setTitle = (title) => {
            this.title = title;
        };
        this.getTitle = () => {
            return this.title;
        };
        this.addTestData = (name, type, value) => {
            const testData = new ASTestData_1.ASTestData();
            testData.setName(name);
            testData.setType(type);
            testData.setValue(value);
            this.testData.addItem(testData);
        };
        this.getTestData = () => {
            return this.testData;
        };
        this.setWidgetId = (widgetId) => {
            this.widgetId = widgetId;
        };
        this.getWidgetId = () => {
            return this.widgetId;
        };
        this.setTestReport = (status, error) => {
            const testReport = new ASTestCaseReport_1.ASTestCaseReport();
            testReport.setStatus(status);
            testReport.setErrorDescription(error);
            this.testReport = testReport;
            return testReport;
        };
        this.getTestReport = () => {
            return this.testReport;
        };
        this.addStep = (step) => {
            this.steps.addItem(step);
        };
        this.getSteps = () => {
            return this.steps;
        };
        this.setId((0, uuid_1.v4)());
        this.setDisplayTcId(this.generateDisplayTCID());
    }
    setScreenId(id) {
        this.screenId = id;
    }
    getScreenId() {
        return this.screenId;
    }
    setType(type) {
        this.type = type;
    }
    getType() {
        return this.type;
    }
    setDisplayTcId(id) {
        this.displayTcId = id;
    }
    generateDisplayTCID() {
        const randomNumber = Math.floor(Math.random() * 10000); // 0 to 99999
        const paddedNumber = randomNumber.toString().padStart(4, "0"); // ensures 5 digits
        return `TC${paddedNumber}`;
    }
}
exports.ASTestCase = ASTestCase;
ASTestCase.createTestCasesForWidget = (widget) => {
    const generator = new ASWidgetTestCaseGenerator_1.ASWidgetTestCaseGenerator(widget);
    return generator.generateTestCases();
};
