"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASWorkflowOutput = void 0;
const ASWorkflowExpression_1 = require("./ASWorkflowExpression");
class ASWorkflowOutput {
    constructor() {
        this.setWorkflowExpression = (expression) => {
            this.workflowExpression = new ASWorkflowExpression_1.ASWorkflowExpression(expression);
        };
        this.getWorkflowExpression = () => {
            return this.workflowExpression;
        };
        this.getName = () => {
            return this.name;
        };
        this.setName = (name) => {
            this.name = name;
        };
        this.setOutputRef = (outputRef) => {
            this.outputRef = outputRef;
        };
        this.getOutputRef = () => {
            return this.outputRef;
        };
        this.setOutput = (output) => {
            this.output = output;
        };
        this.getOutput = () => {
            return this.output;
        };
        this.setWorkflowStep = (workflowStep) => {
            this.step = workflowStep;
        };
        this.getWorkflowStep = () => {
            return this.step;
        };
    }
}
exports.ASWorkflowOutput = ASWorkflowOutput;
