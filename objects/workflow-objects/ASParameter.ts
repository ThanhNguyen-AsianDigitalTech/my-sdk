import { ASDataTypes } from "../main/types";
import { ASWorkflowExpression } from "./ASWorkflowExpression";

export type INTypes = "query" | "path" | "body" | "header" | "cookie" | "expression";

export class ASParameter {
  private name: string;
  private in: INTypes;
  // private required: boolean = true;
  private value: string;
  private type: ASDataTypes;
  // private xMappingSchema: string;

  private workflowExpression: ASWorkflowExpression;

  public setWorkflowExpression = (expression: string) => {
    this.workflowExpression = new ASWorkflowExpression(expression);
  };

  public getWorkflowExpression = (): ASWorkflowExpression => {
    return this.workflowExpression;
  };

  public setName = (name: string) => {
    this.name = name;
  };

  public getName = () => {
    return this.name;
  };

  // public setRequired = (required: boolean) => {
  //   this.required = required;
  // };

  // public getRequired = () => {
  //   return this.required;
  // };

  public setValue = (value: string) => {
    this.value = value;
  };

  public getValue = () => {
    return this.value;
  };

  public setIn = (inputType: INTypes) => {
    this.in = inputType;
  };

  public getInType = () => {
    return this.in;
  };

  public setType = (type: ASDataTypes) => {
    this.type = type;
  };

  public getType = () => {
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
