import { ASItems } from "./ASItems";

export class ASSchema {
  private name: string;
  private type: string;
  private required: boolean;
  private value: string;
  private items: ASItems;

  public setName = (name: string) => {
    this.name = name;
  };

  public getName = () => {
    return this.name;
  };

  public setType = (type: string) => {
    this.type = type;
  };

  public getType = () => {
    return this.type;
  };

  public setRequired = (required: boolean) => {
    this.required = required;
  };

  public getRequired = () => {
    return this.required;
  };

  public setValue = (value: string) => {
    this.value = value;
  };

  public getValue = () => {
    return this.value;
  };
}
