import { ASObject } from "../ASObject";

export class ASTestData extends ASObject {
  private type: string;
  private isLock: boolean;
  private value: string;

  public setValue = (value: string) => {
    this.value = value;
  };

  public getValue() {
    return this.value;
  }

  public setType = (type: string) => {
    this.type = type;
  };

  public getType = () => {
    return this.type;
  };

  public setIsLock = (isLock: boolean) => {
    this.isLock = isLock;
  };

  public getIsLock = () => {
    return this.isLock;
  };
}
