/**
 * in current implementation when we have events with ASAppWorkflows, we are pushing multiple screens as screenRef, so the issue is when if need to update ASAppWorkflow from current event instance we need to remove that screenRef from that ASAppWorkflow instance.
 * if we need to delete current event instance, in that time also we need to remove that screenRef from used ASAppWorkflow class
 */

import {
  ASAppWorkflow,
  ASScreen,
  ASBranch,
  ASNotification,
  ASVariable,
  ASUtils,
  ASWidget,
} from "./";
import { ASObject } from "./ASObject";
import { ASConfigObject } from "./ASConfigObject";
import { ASDataMappingValidator } from "./ASDataMappingValidator";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ERROR_MESSAGES, Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";
import { ASStateTypes, AttributeValidateTypes } from "./main/enums";
import { ASEventHandlerTypes, EventTypes } from "./main/types";
import { v4 as uuidV4 } from "uuid";

export type Source = "form" | "context" | "screen";

export class ASEvent extends ASObject {
  private event: EventTypes;
  private eventHandlerType: ASEventHandlerTypes;
  private eventHandler:
    | ASBranch
    | ASAppWorkflow
    | ASScreen
    | ASNotification
    | ASVariable
    | string;
  private dataMapping: ASConfigObject = {};
  private errorMessage: ASConfigObject = {};
  private parentRef: ASScreen | ASAppWorkflow | ASBranch | ASWidget;
  private screenRefs: ASScreen[] = [];

  constructor(
    eventType: EventTypes,
    handlerType: ASEventHandlerTypes,
    handler: string
  ) {
    super();
    const handlerInstance = this.getHandlerInstance(handlerType, handler);
    if (handlerInstance) {
      this.setEvent(eventType);
      this.setEventHandlerType(handlerType);
      this.setEventHandler(handlerInstance);
      this.setId(uuidV4());
    } else {
      throw new Error(
        ERROR_MESSAGES.HANDLER_NOT_AVAILABLE.replace(
          "${handlerType}",
          handlerType
        ).replace("${handler}", handler)
      );
    }
  }

  public getParentRefType() {
    if (this.parentRef instanceof ASScreen) {
      return "SCREEN";
    }
    if (this.parentRef instanceof ASAppWorkflow) {
      return "WORKFLOW";
    }
    if (this.parentRef instanceof ASBranch) {
      return "BRANCH";
    }
    if (this.parentRef instanceof ASWidget) {
      return "WIDGET";
    }
  }

  private getHandlerInstance = (
    handlerType: ASEventHandlerTypes,
    handler: string
  ) => {
    const currentASApp = AppStudioSDK.getAppManager().getCurrentApp();
    switch (handlerType) {
      case "BRANCH":
        return (
          currentASApp.getBranchList().getItemByName(handler) ??
          currentASApp.getBranchList().getItemById(handler)
        );
        break;
      case "WORKFLOW":
        const appWorkflow =
          currentASApp.getWorkflowMappingList().getItemByName(handler) ??
          currentASApp.getWorkflowMappingList().getItemById(handler);
        appWorkflow?.setScreenRefs(this.screenRefs);
        return appWorkflow;
        break;
      case "SCREEN":
        return (
          currentASApp.getScreenList().getItemByName(handler) ??
          currentASApp.getScreenList().getItemById(handler)
        );
        break;
      case "VARIABLE":
        return (
          currentASApp.getVariableList().getItemByName(handler) ??
          currentASApp.getVariableList().getItemById(handler)
        );
        break;
      case "NOTIFICATION":
      case "POPUP":
      case "SUBMIT":
        return handler;
    }
  };

  private setEvent = (eventType: EventTypes) => {
    this.event = eventType;
  };

  public getEvent = (): EventTypes => {
    return this.event;
  };

  private setEventHandlerType = (handlerType: ASEventHandlerTypes) => {
    this.eventHandlerType = handlerType;
  };

  public getEventHandlerType = (): ASEventHandlerTypes => {
    return this.eventHandlerType;
  };

  private setEventHandler = (
    handler:
      | ASBranch
      | ASAppWorkflow
      | ASScreen
      | ASNotification
      | ASVariable
      | string
  ) => {
    this.eventHandler = handler;
  };

  public getEventHandler = ():
    | ASBranch
    | ASAppWorkflow
    | ASScreen
    | ASNotification
    | ASVariable
    | string => {
    return this.eventHandler;
  };


  public setDataMapping = (attribute: string, value: string) => {
    let nodeId = "";
    if (this.parentRef instanceof ASWidget) {
      nodeId = this.parentRef.getScreenRef().getId();
    } else {
      nodeId = this.parentRef.getId();
    }
    // If it's already encoded -> set without validating
    if (ASUtils.isDataMappingEncoded(attribute, value)) {
      this.dataMapping = {
        ...this.dataMapping,
        [attribute]: { value: value },
      };

      this.parentRef
        .getDependencyGraph()
        .addDataMappingReferences(nodeId, attribute, value, this, "event");
      return;
    }
    try {
      const dataMappingValidator = new ASDataMappingValidator();
      if (
        this.eventHandler instanceof ASAppWorkflow &&
        this.eventHandler.getState() !== ASStateTypes.INITIALIZED &&
        this.eventHandler.getState() !== ASStateTypes.PARTIALLY_LOADED
      ) {
        dataMappingValidator.validateDataMapping(
          attribute,
          value,
          AttributeValidateTypes.WORKFLOW_INPUTS,
          this.screenRefs,
          this
        );
      } else if (
        this.eventHandler instanceof ASScreen &&
        this.eventHandler.getState() !== ASStateTypes.INITIALIZED &&
        this.eventHandler.getState() !== ASStateTypes.PARTIALLY_LOADED
      ) {
        dataMappingValidator.validateDataMapping(
          attribute,
          value,
          AttributeValidateTypes.SCREEN_PARAMS,
          this.screenRefs,
          this
        );
      } else if (
        this.eventHandler instanceof ASVariable &&
        this.eventHandler.getState() !== ASStateTypes.INITIALIZED &&
        this.eventHandler.getState() !== ASStateTypes.PARTIALLY_LOADED
      ) {
        dataMappingValidator.validateDataMapping(
          "",
          value,
          AttributeValidateTypes.NONE,
          this.screenRefs,
          this
        );
      }

      // this.dataMapping[attribute] = { value: value };
      const encode = ASUtils.encodeDataMapping(
        attribute,
        value,
        this.eventHandler,
        this.screenRefs[this.screenRefs.length - 1]
      );

      if (encode.attribute in this.dataMapping) {
        this.removeDataMapping(attribute);
      }

      this.dataMapping = {
        ...this.dataMapping,
        [encode.attribute]: { value: encode.dataMap },
      };

      this.parentRef
        .getDependencyGraph()
        .addDataMappingReferences(
          nodeId,
          encode.attribute,
          encode.dataMap,
          this,
          "event"
        );
    } catch (err) {
      throw throwError(err, Error_Name.SET_DATA_MAPPING_ERR);
    }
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
            this.eventHandler,
            this.screenRefs[this.screenRefs.length - 1]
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


  public removeDataMapping = (key: string, encoded: boolean = false) => {
    let reference = "";
    if (encoded) {
      reference = key;
    } else {
      if (this.eventHandler instanceof ASScreen) {
        const referenceObject = this.eventHandler
          .getScreenParams()
          .getItemByName(key);
        reference = referenceObject?.getId() || "";
      } else if (this.eventHandler instanceof ASAppWorkflow) {
        const referenceObject = this.eventHandler
          .getWorkflow()
          .getInputs()
          .find((input) => input.getName() === key);
        reference = referenceObject?.getId() || "";
      } else {
        reference = key;
      }
    }

    if (this.dataMapping.hasOwnProperty(reference)) {
      const dependencyGraph = this.parentRef.getDependencyGraph();
      const dataMap = (this.dataMapping[reference] as any).value;
      const srcId =
        this.parentRef instanceof ASWidget
          ? this.parentRef.getScreenRef().getId()
          : this.parentRef.getId();
      dependencyGraph.removeDataMappingReferences(
        srcId,
        reference,
        dataMap,
        this,
        "event"
      );
      delete this.dataMapping[reference];
    } else {
      throw new Error(ERROR_MESSAGES.MAP_NAME_NT_FND.replace("${key}", key));
    }
  };

  setErrorMessage = (field: string, message: string) => {
    this.errorMessage[field] = message;
  };

  getErrorMessage = () => {
    return this.errorMessage;
  };

  getEventHandlerName = () => {
    if (
      this.eventHandler instanceof ASAppWorkflow ||
      this.eventHandler instanceof ASBranch ||
      this.eventHandler instanceof ASScreen ||
      this.eventHandler instanceof ASNotification ||
      this.eventHandler instanceof ASVariable
    ) {
      return this.eventHandler.getName();
    }

    return this.eventHandler;
  };

  getEventHandlerId = () => {
    if (
      this.eventHandler instanceof ASAppWorkflow ||
      this.eventHandler instanceof ASBranch ||
      this.eventHandler instanceof ASScreen ||
      this.eventHandler instanceof ASNotification ||
      this.eventHandler instanceof ASVariable
    ) {
      return this.eventHandler.getId();
    }

    return this.eventHandler;
  };

  public addScreenRef = (screenRef: ASScreen) => {
    this.screenRefs.push(screenRef);
  };

  public setScreenRefs = (screenRefs: ASScreen[]) => {
    this.screenRefs = screenRefs;
  };

  public setParentRef = (
    ref: ASScreen | ASAppWorkflow | ASWidget | ASBranch
  ) => {
    this.parentRef = ref;
  };

  public getParentRef() {
    return this.parentRef;
  }

  public save = () => {};
}
