import { ASObject } from "./ASObject";
import { ASDataTypes } from "./main/types";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";

export class ASVariable extends ASObject {
  private dataType: ASDataTypes;
  private defaultValue: any;

  constructor(name: string, dataType: ASDataTypes, description?: string) {
    super();
    this.setName(name);
    this.setDataType(dataType);

    if (description) this.setDescription(description);
  }

  public setDataType = (dataType: ASDataTypes) => {
    this.dataType = dataType;
  };

  public getDataType = () => {
    return this.dataType;
  };

  public setDefaultValue = (defaultValue: any) => {
    this.defaultValue = defaultValue;
  };

  public getDefaultValue = () => {
    return this.defaultValue;
  };

  public getPayload() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      dataType: this.dataType,
      defaultValue: this.defaultValue,
      lastUpdatedTime: this.lastUpdatedTime,
      createdAt: this.lastSavedTime,
    };
  }

  public async save() {
    const client = await AppStudioSDK.getApiClient();
    const payload = this.getPayload();
    try {
      await client.callApi("PUT", `/variables/${this.getId()}`, payload);
    } catch (err) {
      throw throwError(err, Error_Name.SAVE_VAR_ERR);
    }
  }
}
