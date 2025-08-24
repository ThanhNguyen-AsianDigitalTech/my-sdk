import { ASParameter } from "./ASParameter";
import { ASWorkflowStep } from "./ASWorkflowStep";
import { ASWorkflowExpression } from "./ASWorkflowExpression";
export class ASWorkflowOutput {
  private name: string;
  private outputRef: string;
  private output: ASParameter;
  private step: ASWorkflowStep;
  private workflowExpression: ASWorkflowExpression;

  public setWorkflowExpression = (expression: string) => {
    this.workflowExpression = new ASWorkflowExpression(expression);
  };

  public getWorkflowExpression = (): ASWorkflowExpression => {
    return this.workflowExpression;
  };

  public getName = () => {
    return this.name;
  };

  public setName = (name: string) => {
    this.name = name;
  };

  public setOutputRef = (outputRef: string) => {
    this.outputRef = outputRef;
  };

  public getOutputRef = () => {
    return this.outputRef;
  };

  public setOutput = (output: ASParameter) => {
    this.output = output;
  };

  public getOutput = () => {
    return this.output;
  };

  public setWorkflowStep = (workflowStep: ASWorkflowStep) => {
    this.step = workflowStep;
  };

  public getWorkflowStep = () => {
    return this.step;
  };
}
