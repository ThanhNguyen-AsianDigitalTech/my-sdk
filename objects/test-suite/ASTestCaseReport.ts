import { ASTestSuiteStatus } from "../main/types";

export class ASTestCaseReport {
  private status: ASTestSuiteStatus;
  private errorDescription: string;

  public setStatus = (status: ASTestSuiteStatus) => {
    this.status = status;
  };

  public getStatus = () => {
    return this.status;
  };

  public setErrorDescription = (errorDescription: string) => {
    this.errorDescription = errorDescription;
  };

  public getErrorDescription = () => {
    return this.errorDescription;
  };
}
