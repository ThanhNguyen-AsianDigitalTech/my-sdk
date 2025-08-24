import { ASObject } from "./ASObject";
import { ASEvent } from "./ASEvent";
import { ASWorkflow } from "./workflow-objects/ASWorkflow";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ASEventHandlerTypes, EventTypes } from "./main/types";
import { ASScreen } from "./ASScreen";
import { ASObjectList } from "./ASObjectList";

export class ASAppWorkflow extends ASObject {
  private workflow: ASWorkflow;
  private events: ASObjectList<ASEvent> = new ASObjectList();
  private screenRefs: ASScreen[] = [];

  public setWorkflow = (workflow: ASWorkflow) => {
    this.workflow = workflow;
  };

  public getWorkflow = (): ASWorkflow => {
    return this.workflow;
  };

  public setEvent = (
    eventType: EventTypes,
    handlerType: ASEventHandlerTypes,
    handler: string,
    eventId: string = ""
  ): ASEvent => {
    const event = new ASEvent(eventType, handlerType, handler);
    event.setScreenRefs(this.screenRefs);
    event.setParentRef(this);
    eventId && event.setId(eventId);
    this.events.addItem(event);
    this.getDependencyGraph().addEventReference(this.id, event, "direct");
    return event;
  };

  public getEvents = (): ASEvent[] => {
    return Array.from(this.events);
  };

  public removeEvent = (id: string) => {
    const event = this.events.getItemById(id);
    event && this.getDependencyGraph().removeEventConnectionNode(event);
    this.events.deleteItemById(id);
  };

  public save = async () => {
    //need to implement save API
    const payload = this.getPayload();
    const appId = AppStudioSDK.getAppManager().getCurrentApp().getId();

    const client = await AppStudioSDK.getApiClient();
    await client.callApi(
      "PUT",
      `/apps/${appId}/workflows/${this.getId()}`,
      payload
    );
  };

  private getPayload = () => {
    const payload = {
      name: this.getName(),
      workflow: this.getWorkflow().getName(),
      events: Array.from(this.events).map((event) => ({
        id: event.getId(),
        event: event.getEvent(),
        eventHandlerType: event.getEventHandlerType(),
        eventHandler: event.getEventHandlerId(),
        dataMapping: event.getDataMapping(false),
        errorMessage: event.getErrorMessage(),
      })),
      environment: "",
    };

    return payload;
  };

  public addScreenRef = (screen: ASScreen) => {
    this.screenRefs.push(screen);
  };

  public setScreenRefs = (screens: ASScreen[]) => {
    this.screenRefs = screens;
    if (this.getEvents()) {
      for (const event of this.getEvents()) {
        event.setScreenRefs(screens);
      }
    }
  };
}
