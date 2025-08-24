import { ASWorkflowActionCriteriaTypes } from "../main/types";
import { ASWorkflowExpression } from "./ASWorkflowExpression";

export class ASWorkflowCriteria {
  private context: string;
  private condition: string;
  private type: ASWorkflowActionCriteriaTypes;
  private workflowExpression: ASWorkflowExpression;

  public setWorkflowExpression = (expression: string) => {
    this.workflowExpression = new ASWorkflowExpression(expression);
  };

  public getWorkflowExpression = (): ASWorkflowExpression => {
    return this.workflowExpression;
  };

  public setContext = (context: string) => {
    this.context = context;
  };

  public getContext = () => {
    return this.context;
  };

  public setCondition = (condition: string) => {
    this.condition = condition;
  };

  public getCondition = () => {
    return this.condition;
  };

  public setType = (type: ASWorkflowActionCriteriaTypes) => {
    this.type = type;
  };

  public getType = () => {
    return this.type;
  };
}
