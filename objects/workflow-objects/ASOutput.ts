import { ASDataTypes } from "../main/types";
import { ASParameter, INTypes } from "./ASParameter";

export class ASOutput {
  // private schema: ASConfigObject;
  private parameters: ASParameter[] = [];

  // public getSchema = () => {
  //   return this.schema;
  // };

  // public setSchema = (schema: ASConfigObject) => {
  //   this.schema = schema;
  // };

  public getParameters = (): ASParameter[] => {
    return this.parameters;
  };

  public setParameters = (parameters: ASParameter[]) => {
    this.parameters = parameters;
  };

  public addOutputParameter = (
    name: string,
    inputType: INTypes,
    value: string,
    type?: ASDataTypes
    // required?: boolean
  ) => {
    const param = new ASParameter();
    param.setName(name);
    param.setIn(inputType);
    param.setValue(value);

    if (type) param.setType(type);

    // if (required) {
    //   param.setRequired(required);
    // }
    this.parameters.push(param);

    return param;
  };
}
