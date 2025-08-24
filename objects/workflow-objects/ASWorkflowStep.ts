import { ASObjectList } from "../ASObjectList";
import { ERROR_MESSAGES } from "../error-handler/ErrorConstants";
import { ASWorkflowActionCriteriaTypes } from "../main/types";
import { ASApi } from "./ASApi";
import { ASOutput } from "./ASOutput";
import { ASParameter, INTypes } from "./ASParameter";
import { ACTION_TYPE, ASWorkflowAction } from "./ASWorkflowAction";
import { ASWorkflowCriteria } from "./ASWorkflowCriteria";
import { ASWorkflowFailureAction } from "./ASWorkflowFailureAction";

export type ACTION = "SUCCESS_ACTION" | "FAILURE_ACTION";

export class ASWorkflowStep {
  private stepId: string;
  private description: string;
  private api: ASApi;
  private onSuccess: ASObjectList<ASWorkflowAction> =
    new ASObjectList<ASWorkflowAction>();
  private parameters: ASParameter[] = [];
  private onFailure: ASObjectList<ASWorkflowFailureAction> =
    new ASObjectList<ASWorkflowFailureAction>();
  private successCriteria: ASObjectList<ASWorkflowCriteria> =
    new ASObjectList<ASWorkflowCriteria>();
  private output: ASOutput;
  private dependsOn: string;

  public getStepId = () => {
    return this.stepId;
  };

  public setStepId = (id: string) => {
    this.stepId = id;
  };

  public getDescription = () => {
    return this.description;
  };

  public setDescription = (description: string) => {
    this.description = description;
  };

  public setApi = (api: ASApi) => {
    this.api = api;
  };

  public getApi = (): ASApi => {
    return this.api;
  };

  public getOnSuccess = () => {
    return this.onSuccess;
  };

  public getOnFailure = () => {
    return this.onFailure;
  };

  public getServiceName = () => {};

  public addWorkflowAction = (
    type: ACTION,
    actionType: ACTION_TYPE,
    stepId: string
  ) => {
    const workflowAction =
      type === "FAILURE_ACTION"
        ? new ASWorkflowFailureAction()
        : new ASWorkflowAction();
    workflowAction.setType(actionType);
    workflowAction.setStepId(stepId);

    switch (type) {
      case "SUCCESS_ACTION":
        this.onSuccess.addItem(workflowAction);
        break;
      case "FAILURE_ACTION":
        if (workflowAction instanceof ASWorkflowFailureAction)
          this.onFailure.addItem(workflowAction);
        break;
    }
    return workflowAction;
  };

  public setDependsOn = (dependsOn: string) => {
    this.dependsOn = dependsOn;
  };

  public getDependsOn = () => {
    return this.dependsOn;
  };

  public addInputParameter = (
    name: string,
    type: INTypes,
    value: string
  ): ASParameter => {
    const parameter = new ASParameter();
    parameter.setName(name);
    parameter.setIn(type);
    parameter.setValue(value);

    this.parameters.push(parameter);
    return parameter;
  };

  public getParameters = (): ASParameter[] => {
    return this.parameters;
  };

  public getParametersByInType = (type: INTypes): ASParameter[] => {
    const filteredParameters: ASParameter[] = this.parameters.filter(
      (parameter) => parameter.getInType() === type
    );
    return filteredParameters;
  };

  public getOutput = (): ASOutput => {
    return this.output;
  };

  public setOutput = (output: ASOutput) => {
    this.output = output;
  };

  public getParameterBySchemaProperty = (
    propertyName: string
  ): string | null => {
    const parameter = this.parameters.find(
      (parameter) => parameter.getName() === propertyName
    );
    if (parameter) {
      return parameter.getValue();
    } else {
      return null;
    }
  };

  public getSuccessCriteria = () => {
    return this.successCriteria;
  };

  public addSuccessCriteria = (
    condition: string,
    context?: string,
    type?: ASWorkflowActionCriteriaTypes
  ) => {
    const criteria = new ASWorkflowCriteria();
    criteria.setCondition(condition);

    if (context) criteria.setContext(context);
    if (type) criteria.setType(type);

    this.successCriteria.addItem(criteria);
    return criteria;
  };
}
