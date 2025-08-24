import { ASValidationTypes } from "./main/types";

export class ASValidationRule {
  private preCondition: string;
  private type: ASValidationTypes;
  private errorMessage: string;
  private rule: string | number;

  public setPreCondition = (precondition: string) => {
    this.preCondition = precondition;
  };

  public getPreConditon = (): string => {
    return this.preCondition;
  };

  public setType = (type: ASValidationTypes) => {
    this.type = type;
  };

  public getType = (): string => {
    return this.type;
  };

  public setErrorMessage = (message: string) => {
    this.errorMessage = message;
  };

  public getErrorMessage = (): string => {
    return this.errorMessage;
  };

  public setRule = (rule: string | number) => {
    this.rule = rule;
  };

  public getRule = (): string | number => {
    return this.rule;
  };
}
