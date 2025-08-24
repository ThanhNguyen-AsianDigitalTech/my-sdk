"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASPreCondition = void 0;
class ASPreCondition {
    constructor() {
        this.setAction = (action) => {
            this.action = action;
        };
        this.getAction = () => {
            return this.action;
        };
        this.setDescription = (description) => {
            this.description = description;
        };
        this.getDescription = () => {
            return this.description;
        };
        this.setTestCaseId = (testCaseId) => {
            this.testCaseId = testCaseId;
        };
        this.getTestCaseId = () => {
            return this.testCaseId;
        };
    }
}
exports.ASPreCondition = ASPreCondition;
