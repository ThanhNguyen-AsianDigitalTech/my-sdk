"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASTestCaseReport = void 0;
class ASTestCaseReport {
    constructor() {
        this.setStatus = (status) => {
            this.status = status;
        };
        this.getStatus = () => {
            return this.status;
        };
        this.setErrorDescription = (errorDescription) => {
            this.errorDescription = errorDescription;
        };
        this.getErrorDescription = () => {
            return this.errorDescription;
        };
    }
}
exports.ASTestCaseReport = ASTestCaseReport;
