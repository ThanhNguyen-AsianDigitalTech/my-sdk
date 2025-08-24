"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASParameter = void 0;
const ASWorkflowExpression_1 = require("./ASWorkflowExpression");
class ASParameter {
    constructor() {
        this.setWorkflowExpression = (expression) => {
            this.workflowExpression = new ASWorkflowExpression_1.ASWorkflowExpression(expression);
        };
        this.getWorkflowExpression = () => {
            return this.workflowExpression;
        };
        this.setName = (name) => {
            this.name = name;
        };
        this.getName = () => {
            return this.name;
        };
        // public setRequired = (required: boolean) => {
        //   this.required = required;
        // };
        // public getRequired = () => {
        //   return this.required;
        // };
        this.setValue = (value) => {
            this.value = value;
        };
        this.getValue = () => {
            return this.value;
        };
        this.setIn = (inputType) => {
            this.in = inputType;
        };
        this.getInType = () => {
            return this.in;
        };
        this.setType = (type) => {
            this.type = type;
        };
        this.getType = () => {
            return this.type;
        };
        // public setXmappingSchema = (xMappingSchema: string) => {
        //   this.xMappingSchema = xMappingSchema;
        // };
        // public getXmappingSchema = () => {
        //   return this.xMappingSchema;
        // };
        // public getDisplayText(key: string) {
        //   if (this.xMappingSchema) {
        //     const parsedXMappingSchema = JSON.parse(this.xMappingSchema);
        //     if (parsedXMappingSchema[key]) {
        //       return parsedXMappingSchema[key].displayText;
        //     }
        //   }
        //   return "";
        // }
    }
}
exports.ASParameter = ASParameter;
