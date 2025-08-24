import { ASObject } from "./ASObject";
import { ASDataTypes } from "./main/types";
import { v4 as uuidV4 } from "uuid";

export class ASScreenParameter extends ASObject {
  private type: ASDataTypes;

  constructor() {
    super();
    this.setId(uuidV4());
  }
  public setDataType = (dataType: ASDataTypes) => {
    this.type = dataType;
  };
  public getDataType() {
    return this.type;
  }
}
