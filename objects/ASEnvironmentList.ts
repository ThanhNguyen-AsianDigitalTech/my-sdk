import { ASEnvironment } from "./ASEnvironment";
import { ASObjectList } from "./ASObjectList";
import { ERROR_MESSAGES, Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";
import "./extentions/ArrayExtentions";

export class ASEnvironmentList extends ASObjectList<ASEnvironment> {
  public getEnvironmentTypes = (): string[] => {
    const envTypes: string[] = [];

    this.getItems().forEach((environment) => {
      if (!envTypes.includes(environment.getEnvironmentType())) {
        envTypes.push(environment.getEnvironmentType());
      }
    });
    return envTypes;
  };

  public getEnvironmentByType = (envType: string): ASEnvironment[] => {
    try {
      // const environment = this.filterItems("environmentType", envType);
      const environment = this.getItems().filter((item) => item.getEnvironmentType() === envType)
      if (environment.isEmpty()) {
        throw new Error(
          ERROR_MESSAGES.ENV_DT_NT_FND.replace("${env}", envType)
        );
      } else {
        return environment;
      }
    } catch (err) {
      throw throwError(err, Error_Name.GET_ENV_BY_TYPE);
    }
  };

  public getAttributeByEnvironment = (
    envType: string,
    attribute: string
  ): ASEnvironment => {
    try {
      const envAttribute = this.getItems().find(
        (environment) =>
          environment.getEnvironmentType() === envType &&
          environment.getAttribute() === attribute
      );

      if (!envAttribute) {
        throw new Error(ERROR_MESSAGES.ENV_ATTR_NT_FND);
      } else {
        return envAttribute;
      }
    } catch (err) {
      throw throwError(err, Error_Name.GET_ATTR_BY_ENV);
    }
  };

  public addEnvironment = (
    environmentType: string,
    attribute: string,
    value: string
  ): ASEnvironment => {
    const env = new ASEnvironment();
    env.setEnvironmentType(environmentType);
    env.setAttribute(attribute);
    env.setValue(value);

    this.addItem(env);

    return env;
  };
}
