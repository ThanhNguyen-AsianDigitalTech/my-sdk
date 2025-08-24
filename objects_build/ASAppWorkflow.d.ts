import { ASObject } from "./ASObject";
import { ASEvent } from "./ASEvent";
import { ASWorkflow } from "./workflow-objects/ASWorkflow";
import { ASEventHandlerTypes, EventTypes } from "./main/types";
import { ASScreen } from "./ASScreen";
export declare class ASAppWorkflow extends ASObject {
    private workflow;
    private events;
    private screenRefs;
    setWorkflow: (workflow: ASWorkflow) => void;
    getWorkflow: () => ASWorkflow;
    setEvent: (eventType: EventTypes, handlerType: ASEventHandlerTypes, handler: string, eventId?: string) => ASEvent;
    getEvents: () => ASEvent[];
    removeEvent: (id: string) => void;
    save: () => Promise<void>;
    private getPayload;
    addScreenRef: (screen: ASScreen) => void;
    setScreenRefs: (screens: ASScreen[]) => void;
}
