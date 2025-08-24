"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASUserInput = void 0;
const ASObject_1 = require("../ASObject");
const ASWorkflowExpression_1 = require("./ASWorkflowExpression");
class ASUserInput extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.required = false;
        this.setWorkflowExpression = (expression) => {
            this.workflowExpression = new ASWorkflowExpression_1.ASWorkflowExpression(expression);
        };
        this.getWorkflowExpression = () => {
            return this.workflowExpression;
        };
        this.setType = (type) => {
            this.type = type;
        };
        this.getType = () => {
            return this.type;
        };
        this.setValue = (value) => {
            this.value = value;
        };
        this.getValue = () => {
            return this.value;
        };
        this.setXSchema = (schema) => {
            this.xSchema = schema;
        };
        this.getXSchema = () => {
            return this.xSchema;
        };
        this.getSchemaObject = () => {
            return this.xSchema;
        };
        this.setRequired = (required) => {
            this.required = required;
        };
        this.isRequired = () => {
            return this.required;
        };
    }
}
exports.ASUserInput = ASUserInput;
