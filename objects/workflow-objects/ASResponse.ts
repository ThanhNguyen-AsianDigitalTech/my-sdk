import { ASConfigObject } from "../ASConfigObject";

export class ASResponse {
  private code: string;
  private contentType: string;
  private schema: ASConfigObject;

  public setCode = (code: string) => {
    this.code = code;
  };

  public getCode = () => {
    return this.code;
  };

  public setContentType = (contentType: string) => {
    this.contentType = contentType;
  };

  public getContentType = () => {
    return this.contentType;
  };

  public setSchema = (schema: ASConfigObject) => {
    this.schema = schema;
  };

  public getSchema = () => {
    return this.schema;
  };
}
