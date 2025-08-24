import { ASEvent } from "./ASEvent";
import { ASObject } from "./ASObject";
import { ASEventHandlerTypes, EventTypes } from "./main/types";

export class ASNotification extends ASObject {
  private type: string;
  private message: string;
  private events: ASEvent[] = [];
  private widget: string;

  constructor(name: string, type: string, message: string) {
    super();
    this.setName(name);
    this.setType(type);
    this.setMessage(message);
  }

  public setType = (type: string) => {
    this.type = type;
  };

  public getType = (): string => {
    return this.type;
  };

  public setMessage = (message: string) => {
    this.message = message;
  };

  public getMessage = (): string => {
    return this.message;
  };

  public setWidget = (widget: string) => {
    this.widget = widget;
  };

  public getWidget = (): string => {
    return this.widget;
  };

  public setEvent = (
    eventType: EventTypes,
    handlerType: ASEventHandlerTypes,
    handler: string
  ): ASEvent => {
    const event = new ASEvent(eventType, handlerType, handler);
    this.events.push(event);

    return event;
  };

  public getEvents = (): ASEvent[] => {
    return this.events;
  };
}
