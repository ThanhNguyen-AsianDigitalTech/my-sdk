import { ASObjectList } from "./ASObjectList";

export class ASLibrary<T> extends ASObjectList<T>{
  private id: string;
  private name: string;
  private summary: string;
  private version: string;

  public setId = (id: string): void => {
    this.id = id;
  };

  public getId = (): string => {
    return this.id;
  };

  public setName = (name: string): void => {
    this.name = name;
  };

  public getName = (): string => {
    return this.name;
  };

  public setSummary = (summary: string): void => {
    this.summary = summary;
  };

  public getSummary = (): string => {
    return this.summary;
  };

  public getVersion = (): string => {
    return this.version
  }

  public setVersion = (version: string): void => {
    this.version = version
  }
}
