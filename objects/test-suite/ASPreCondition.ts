export class ASPreCondition {
  private action: string;
  private description: string;
  private testCaseId?: string;

  public setAction = (action: string) => {
    this.action = action;
  };

  public getAction = () => {
    return this.action;
  };

  public setDescription = (description: string) => {
    this.description = description;
  };

  public getDescription = () => {
    return this.description;
  };

  public setTestCaseId = (testCaseId: string) => {
    this.testCaseId = testCaseId;
  };

  public getTestCaseId = () => {
    return this.testCaseId;
  };
}
