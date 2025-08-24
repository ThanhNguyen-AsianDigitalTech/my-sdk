"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASWorkflowFailureAction = void 0;
const ASWorkflowAction_1 = require("./ASWorkflowAction");
class ASWorkflowFailureAction extends ASWorkflowAction_1.ASWorkflowAction {
    constructor() {
        super(...arguments);
        this.getRetryAfter = () => {
            return this.retryAfter;
        };
        this.getRetryLimit = () => {
            return this.retryLimit;
        };
        this.setRetryAfter = (retryAfter) => {
            this.retryAfter = retryAfter;
        };
        this.setRetryLimit = (retryLimit) => {
            this.retryLimit = retryLimit;
        };
    }
}
exports.ASWorkflowFailureAction = ASWorkflowFailureAction;
