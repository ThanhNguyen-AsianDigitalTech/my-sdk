import { ASConfigObject } from "../ASConfigObject";

export class ASRequest {
  private contentType: string;
  private schema: ASConfigObject;

  public getContentType = () => {
    return this.contentType;
  };

  public setContentType = (contentType: string) => {
    this.contentType = contentType;
  };

  public getSchema = () => {
    return this.schema;
  };

  public setSchema = (schema: ASConfigObject) => {
    this.schema = schema;
  };
}
