import { ASWorkflowAction } from "./ASWorkflowAction";

export class ASWorkflowFailureAction extends ASWorkflowAction {
  private retryAfter: number;
  private retryLimit: number;

  public getRetryAfter = () => {
    return this.retryAfter;
  };

  public getRetryLimit = () => {
    return this.retryLimit;
  };

  public setRetryAfter = (retryAfter: number) => {
    this.retryAfter = retryAfter;
  };

  public setRetryLimit = (retryLimit: number) => {
    this.retryLimit = retryLimit;
  };
}
