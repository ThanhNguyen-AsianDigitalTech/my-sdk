import { Error_Name } from "./ErrorConstants";

export class SDKError extends Error {
  name: Error_Name;
  message: string;
  cause: any;

  constructor(name: Error_Name, message: string, cause?: any) {
    super();
    this.name = name;
    this.message = message;
    this.cause = cause;
  }
}
