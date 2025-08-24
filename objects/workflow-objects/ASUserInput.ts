import { ASObject } from "../ASObject";
import { ASWorkflowExpression } from "./ASWorkflowExpression";

export class ASUserInput extends ASObject {
  private type: string;
  private value: string;
  private required: boolean = false;
  private xSchema: object | [];
  private workflowExpression: ASWorkflowExpression;

  public setWorkflowExpression = (expression: string) => {
    this.workflowExpression = new ASWorkflowExpression(expression);
  };

  public getWorkflowExpression = (): ASWorkflowExpression => {
    return this.workflowExpression;
  };

  public setType = (type: string) => {
    this.type = type;
  };

  public getType = () => {
    return this.type;
  };

  public setValue = (value: string) => {
    this.value = value;
  };

  public getValue = () => {
    return this.value;
  };

  public setXSchema = (schema: object) => {
    this.xSchema = schema;
  };

  public getXSchema = () => {
    return this.xSchema;
  };

  public getSchemaObject = () => {
    return this.xSchema;
  };

  public setRequired = (required: boolean) => {
    this.required = required;
  };

  public isRequired = () => {
    return this.required;
  };
}
