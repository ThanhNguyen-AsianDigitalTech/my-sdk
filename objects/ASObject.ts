import { ERROR_MESSAGES } from "./error-handler/ErrorConstants";
import { ASStateTypes } from "./main/enums";
import { ASUtils } from "./main/ASUtils";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ASVariable } from "./";
import { ASDependencyGraph } from "./dependency-graph/ASDependencyGraph";

export class ASObject {
  protected lastUpdatedTime: string;
  protected lastSavedTime: string;
  protected version: string;
  protected name: string;
  protected id: string;
  protected description: string;
  private state: ASStateTypes;
  private dependencyGraph: ASDependencyGraph;

  constructor() {}

  public getDeletable() {
    return this.getDependencyGraph().checkNodeDeletable(this.id);
  }

  public getDependencyGraph() {
    return this.dependencyGraph;
  }

  public setDependencyGraph(value: ASDependencyGraph) {
    this.dependencyGraph = value;
  }

  public create = (name: string, version: string) => {
    this.name = name;
    this.version = version;
  };

  public rename = (name: string) => {
    this.name = name;
  };

  public setId = (id: string) => {
    this.id = id;
  };

  public getId = () => {
    return this.id;
  };

  public setName = (name: string) => {
    if (!name) {
      throw new Error(ERROR_MESSAGES.EMPTY_NAME_VIOLATION);
    }

    if (ASUtils.SPECIAL_CHAR_WITH_SPACE_PATTERN.test(name)) {
      throw new Error(
        ERROR_MESSAGES.NAME_SPACES_SPC_CHARACTERS_VIOLATIONS.replace(
          "${name}",
          `'${name}'`
        )
      );
    }

    if (this instanceof ASVariable) {
      const currentVariableList = AppStudioSDK.getAppManager()
        .getCurrentApp()
        .getVariableList();

      const isExist = currentVariableList.getItemByName(name);
      const isCurrentObject = isExist?.getId() === this.getId();

      if (isExist && isCurrentObject) return;

      if (isExist) {
        throw new Error(ERROR_MESSAGES.VAR_EXIST.replace("${variable}", name));
      }
    }

    this.name = name;
  };

  public getName = () => {
    return this.name;
  };

  public setLastUpdatedTime = (dateTime?: string) => {
    if (dateTime) {
      this.lastUpdatedTime = dateTime;
    } else {
      const timestamp = new Date().toISOString();
      this.lastUpdatedTime = timestamp;
    }
  };

  public getLastUpdatedTime = () => {
    return this.lastUpdatedTime;
  };

  public setLastSavedTime = (dateTime?: string) => {
    if (dateTime) {
      this.lastSavedTime = dateTime;
    } else {
      const timestamp = new Date().toISOString();
      this.lastSavedTime = timestamp;
    }
  };

  public getLastSavedTime = () => {
    return this.lastSavedTime;
  };

  public setVersion = (version: string) => {
    this.version = version;
  };

  public getVersion = () => {
    return this.version;
  };

  public setDescription = (description: string) => {
    this.description = description;
  };

  public getDescription = (): string => {
    return this.description;
  };

  public setState = (state: ASStateTypes) => {
    this.state = state;
  };

  public getState = () => {
    return this.state;
  };
}
