import { ASAppWorkflow } from "./ASAppWorkflow";
import { ASBranch } from "./ASBranch";
import { ASConfigObject } from "./ASConfigObject";
import { ASExpression } from "./ASExpression";
import { ASNotification } from "./ASNotification";
import { ASScreen } from "./ASScreen";
import { ASVariable } from "./ASVariable";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ERROR_MESSAGES } from "./error-handler/ErrorConstants";
import { ASUtils } from "./main/ASUtils";

export type ASActionType = "BRANCH" | "WORKFLOW" | "SCREEN" | "NOTIFICATION";

export class ASAction {
  private type: ASActionType;
  // Value is now handler's ID by default.
  private value: string;
  private dataMapping: ASConfigObject = {};
  private actionHandler:
    | ASBranch
    | ASAppWorkflow
    | ASScreen
    | ASNotification
    | ASVariable
    | string;
  private parentRef: ASExpression;

  constructor(type: ASActionType, value: string) {
    this.type = type;
    const handlerInstance = this.getHandlerInstance(type, value);
    if (handlerInstance) {
      this.actionHandler = handlerInstance;
      this.value = this.getActionHandlerId() ?? value;
    } else {
      throw new Error(
        ERROR_MESSAGES.HANDLER_NOT_AVAILABLE.replace(
          "${handlerType}",
          type
        ).replace("${handler}", value)
      );
    }
  }

  public getActionHandler() {
    return this.actionHandler;
  }

  private getHandlerInstance = (handlerType: ASActionType, handler: string) => {
    const currentASApp = AppStudioSDK.getAppManager().getCurrentApp();
    switch (handlerType) {
      case "BRANCH":
        return (
          currentASApp.getBranchList().getItemByName(handler) ??
          currentASApp.getBranchList().getItemById(handler)
        );
      case "WORKFLOW":
        const appWorkflow =
          currentASApp.getWorkflowMappingList().getItemByName(handler) ??
          currentASApp.getWorkflowMappingList().getItemById(handler);
        return appWorkflow;
      case "SCREEN":
        return (
          currentASApp.getScreenList().getItemByName(handler) ??
          currentASApp.getScreenList().getItemById(handler)
        );
      case "NOTIFICATION":
        return handler;
    }
  };

  public getActionHandlerId() {
    if (
      this.actionHandler instanceof ASAppWorkflow ||
      this.actionHandler instanceof ASBranch ||
      this.actionHandler instanceof ASScreen ||
      this.actionHandler instanceof ASNotification ||
      this.actionHandler instanceof ASVariable
    ) {
      return this.actionHandler.getId();
    }

    return this.actionHandler;
  }

  public getActionHandlerName() {
    if (
      this.actionHandler instanceof ASAppWorkflow ||
      this.actionHandler instanceof ASBranch ||
      this.actionHandler instanceof ASScreen ||
      this.actionHandler instanceof ASNotification ||
      this.actionHandler instanceof ASVariable
    ) {
      return this.actionHandler.getName();
    }

    return this.actionHandler;
  }

  // public setType = (type: ASActionType) => {
  //   this.type = type;
  // };

  // public setValue = (value: string) => {
  //   this.value = value;
  // };

  public getType = () => {
    return this.type;
  };

  public getValue = (decode: boolean = true) => {
    if (decode) {
      return this.getActionHandlerName() ?? "";
    }
    return this.getActionHandlerId() ?? "";
  };

  public getDataMapping = (decode: boolean = true) => {
    if (decode) {
      const result: ASConfigObject = {};
      for (const key in this.dataMapping) {
        if (this.dataMapping.hasOwnProperty(key)) {
          const value = (this.dataMapping[key] as any).value;
          const decoded = ASUtils.decodeDataMapping(
            key,
            value,
            this.actionHandler
          );
          const decodedKey = decoded.attribute;
          if (decodedKey && decoded.dataMap !== undefined) {
            result[decodedKey] = { value: decoded.dataMap };
          }
        }
      }
      return result;
    }
    return this.dataMapping;
  };

  public setDataMapping = (mapKey: string, value: string) => {
    if (ASUtils.isDataMappingEncoded(mapKey, value)) {
      this.dataMapping[mapKey] = { value: value };
      this.parentRef
        .getDependencyGraph()
        .addDataMappingReferences(
          this.parentRef.getParentRef().getId(),
          mapKey,
          value,
          this.parentRef,
          "expression"
        );
      return;
    }
    const encoded = ASUtils.encodeDataMapping(
      mapKey,
      value,
      this.actionHandler
    );

    if (encoded.attribute in this.dataMapping) {
      this.removeDataMapping(mapKey);
    }

    this.dataMapping[encoded.attribute] = { value: encoded.dataMap };

    this.parentRef
      .getDependencyGraph()
      .addDataMappingReferences(
        this.parentRef.getParentRef().getId(),
        encoded.attribute,
        encoded.dataMap,
        this.parentRef,
        "expression"
      );
  };

  public removeDataMapping(key: string, encoded: boolean = false) {
    let reference = "";
    if (encoded) {
      reference = key;
    } else {
      if (this.actionHandler instanceof ASScreen) {
        const referenceObject = this.actionHandler
          .getScreenParams()
          .getItemByName(key);
        reference = referenceObject?.getId() || "";
      } else if (this.actionHandler instanceof ASAppWorkflow) {
        const referenceObject = this.actionHandler
          .getWorkflow()
          .getInputs()
          .find((input) => input.getName() === key);
        reference = referenceObject?.getId() || "";
      } else {
        reference = key;
      }
    }

    if (this.dataMapping.hasOwnProperty(reference)) {
      const dataMap = (this.dataMapping[key] as any).value;
      this.getParentRef()
        .getDependencyGraph()
        .removeDataMappingReferences(
          this.parentRef.getId(),
          reference,
          dataMap,
          this.getParentRef(),
          "expression"
        );
      delete this.dataMapping[reference];
    }
  }

  public setParentRef(parentRef: ASExpression) {
    this.parentRef = parentRef;
  }

  public getParentRef() {
    return this.parentRef;
  }
}
