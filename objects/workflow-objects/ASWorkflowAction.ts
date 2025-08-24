import { ASWorkflowActionCriteriaTypes } from "../main/types";
import { ASWorkflowCriteria } from "./ASWorkflowCriteria";

export type ACTION_TYPE = "goto" | "end" | "retry";

export class ASWorkflowAction {
  private name: string;
  private type: ACTION_TYPE;
  private stepId: string;
  private criteria: ASWorkflowCriteria[] = [];

  public setName = (name: string) => {
    this.name = name;
  };

  public getName = () => {
    return this.name;
  };

  public setType = (type: ACTION_TYPE) => {
    this.type = type;
  };

  public getType = () => {
    return this.type;
  };

  public setStepId = (stepId: string) => {
    this.stepId = stepId;
  };

  public getStepId = () => {
    return this.stepId;
  };

  public setCriteria = (criteria: ASWorkflowCriteria[]) => {
    this.criteria = criteria;
  };

  public addCriteria = (
    context: string,
    condition: string,
    type?: ASWorkflowActionCriteriaTypes
  ) => {
    const criteria = new ASWorkflowCriteria();
    criteria.setContext(context);
    criteria.setCondition(condition);

    if (type) {
      criteria.setType(type);
    }

    this.criteria.push(criteria);

    return criteria;
  };

  public getCriteria = () => {
    return this.criteria;
  };
}
