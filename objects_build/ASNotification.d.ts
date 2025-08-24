import { ASEvent } from "./ASEvent";
import { ASObject } from "./ASObject";
import { ASEventHandlerTypes, EventTypes } from "./main/types";
export declare class ASNotification extends ASObject {
    private type;
    private message;
    private events;
    private widget;
    constructor(name: string, type: string, message: string);
    setType: (type: string) => void;
    getType: () => string;
    setMessage: (message: string) => void;
    getMessage: () => string;
    setWidget: (widget: string) => void;
    getWidget: () => string;
    setEvent: (eventType: EventTypes, handlerType: ASEventHandlerTypes, handler: string) => ASEvent;
    getEvents: () => ASEvent[];
}
