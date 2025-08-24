"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASWorkflowCriteria = void 0;
const ASWorkflowExpression_1 = require("./ASWorkflowExpression");
class ASWorkflowCriteria {
    constructor() {
        this.setWorkflowExpression = (expression) => {
            this.workflowExpression = new ASWorkflowExpression_1.ASWorkflowExpression(expression);
        };
        this.getWorkflowExpression = () => {
            return this.workflowExpression;
        };
        this.setContext = (context) => {
            this.context = context;
        };
        this.getContext = () => {
            return this.context;
        };
        this.setCondition = (condition) => {
            this.condition = condition;
        };
        this.getCondition = () => {
            return this.condition;
        };
        this.setType = (type) => {
            this.type = type;
        };
        this.getType = () => {
            return this.type;
        };
    }
}
exports.ASWorkflowCriteria = ASWorkflowCriteria;
