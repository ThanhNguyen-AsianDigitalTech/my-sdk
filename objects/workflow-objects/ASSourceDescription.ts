import { ASObject } from "../ASObject";

export class ASSourceDescription extends ASObject {
  private url: string;
  private type: string;

  public setUrl = (url: string) => {
    this.url = url;
  };

  public setType = (type: string) => {
    this.type = type;
  };

  public getUrl = () => {
    return this.url;
  };

  public getType = () => {
    return this.type;
  };
}
