import { ASConfigObject } from "../ASConfigObject";

export class ASHistoryManager {
  private snapshots: ASConfigObject = {};

  //   constructor(instance: ASConfigObject) {
  //     this.snapshots = instance;
  //   }

  private getClassName = (instanceObj: any): string => {
    return instanceObj.constructor.name;
  };

  public addSnapshot = (type: string, instanceObj: any, alias = "") => {
    const clone = JSON.stringify(instanceObj);
    const cloneJsonParse = JSON.parse(clone);
    this.snapshots[type ? type : alias] = cloneJsonParse;
  };

  public getSnapshots = (): ASConfigObject => {
    return this.snapshots;
  };
}
