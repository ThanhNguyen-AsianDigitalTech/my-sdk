"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASValidationRule = void 0;
class ASValidationRule {
    constructor() {
        this.setPreCondition = (precondition) => {
            this.preCondition = precondition;
        };
        this.getPreConditon = () => {
            return this.preCondition;
        };
        this.setType = (type) => {
            this.type = type;
        };
        this.getType = () => {
            return this.type;
        };
        this.setErrorMessage = (message) => {
            this.errorMessage = message;
        };
        this.getErrorMessage = () => {
            return this.errorMessage;
        };
        this.setRule = (rule) => {
            this.rule = rule;
        };
        this.getRule = () => {
            return this.rule;
        };
    }
}
exports.ASValidationRule = ASValidationRule;
