/**
 * in current implementation when we have events with ASAppWorkflows, we are pushing multiple screens as screenRef, so the issue is when if need to update ASAppWorkflow from current event instance we need to remove that screenRef from that ASAppWorkflow instance.
 * if we need to delete current event instance, in that time also we need to remove that screenRef from used ASAppWorkflow class
 */
import { ASAppWorkflow, ASScreen, ASBranch, ASNotification, ASVariable, ASWidget } from "./";
import { ASObject } from "./ASObject";
import { ASConfigObject } from "./ASConfigObject";
import { ASEventHandlerTypes, EventTypes } from "./main/types";
export type Source = "form" | "context" | "screen";
export declare class ASEvent extends ASObject {
    private event;
    private eventHandlerType;
    private eventHandler;
    private dataMapping;
    private errorMessage;
    private parentRef;
    private screenRefs;
    constructor(eventType: EventTypes, handlerType: ASEventHandlerTypes, handler: string);
    getParentRefType(): "BRANCH" | "WORKFLOW" | "SCREEN" | "WIDGET" | undefined;
    private getHandlerInstance;
    private setEvent;
    getEvent: () => EventTypes;
    private setEventHandlerType;
    getEventHandlerType: () => ASEventHandlerTypes;
    private setEventHandler;
    getEventHandler: () => ASBranch | ASAppWorkflow | ASScreen | ASNotification | ASVariable | string;
    setDataMapping: (attribute: string, value: string) => void;
    getDataMapping: (decode?: boolean) => ASConfigObject;
    removeDataMapping: (key: string, encoded?: boolean) => void;
    setErrorMessage: (field: string, message: string) => void;
    getErrorMessage: () => ASConfigObject;
    getEventHandlerName: () => string;
    getEventHandlerId: () => string;
    addScreenRef: (screenRef: ASScreen) => void;
    setScreenRefs: (screenRefs: ASScreen[]) => void;
    setParentRef: (ref: ASScreen | ASAppWorkflow | ASWidget | ASBranch) => void;
    getParentRef(): ASWidget | ASScreen | ASAppWorkflow | ASBranch;
    save: () => void;
}
