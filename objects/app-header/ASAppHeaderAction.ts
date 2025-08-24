import { ASEvent } from "../ASEvent";
import { ASObject } from "../ASObject";
import { ASObjectList } from "../ASObjectList";
import {
  ASAppHeaderActionAlignments,
  ASEventHandlerTypes,
  EventTypes,
} from "../main/types";
import { v4 as uuidV4 } from "uuid";
import { ASAppHeader } from "./ASAppHeader";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { throwError } from "../error-handler/ErrorHandler";
import { ERROR_MESSAGES, Error_Name } from "../error-handler/ErrorConstants";

export class ASAppHeaderAction extends ASObject {
  private icon: string;
  private size: number = 24;
  private color: string;
  private events: ASObjectList<ASEvent> = new ASObjectList<ASEvent>();
  private alignment: ASAppHeaderActionAlignments;
  private parentRef: ASAppHeader;

  constructor() {
    super();
    this.setId(uuidV4());
  }

  public setIcon(icon: string) {
    this.icon = icon;
  }

  public getIcon() {
    return this.icon;
  }

  public setSize(size: number) {
    this.size = size;
  }

  public getSize() {
    return this.size;
  }

  public setColor(color: string) {
    this.color = color;
  }

  public getColor() {
    return this.color;
  }

  public setAlignment(alignment: ASAppHeaderActionAlignments) {
    this.alignment = alignment;
  }

  public getAlignment() {
    return this.alignment;
  }

  public setEvent = (
    eventType: EventTypes,
    handlerType: ASEventHandlerTypes,
    handler: string
  ): ASEvent => {
    const event = new ASEvent(eventType, handlerType, handler);
    this.events.addItem(event);

    return event;
  };

  public getEvents() {
    return Array.from(this.events);
  }

  public async uploadIcon(file: File) {
    try {
      const formData = new FormData();
      formData.set("id", this.id);
      formData.set("file", file);
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "PUT",
        `/app-bars/${this.parentRef.getId()}/actions`,
        formData
      );

      const resItem = data.data.actions.find(
        (action: any) => action.id === this.getId()
      );

      this.icon = resItem.icon;
    } catch (err) {
      throw new Error(ERROR_MESSAGES.UPLOAD_ICON_FAILED);
    }
  }

  public setParentRef(ref: ASAppHeader) {
    this.parentRef = ref;
  }

  public async save() {
    try {
      const formData = new FormData();
      formData.set("id", this.id);
      formData.set("color", this.color);
      formData.set("size", String(this.size));
      formData.set("alignment", this.alignment);
      formData.set(
        "events",
        JSON.stringify(
          Array.from(this.getEvents()).map((event) => ({
            id: event.getId(),
            event: event.getEvent(),
            eventHandlerType: event.getEventHandlerType(),
            eventHandler: event.getEventHandlerId(),
            dataMapping: event.getDataMapping(false),
            errorMessage: event.getErrorMessage(),
          }))
        )
      );

      if (this.icon) {
        formData.set("icon", this.icon);
      }

      const client = await AppStudioSDK.getApiClient();
      await client.callApi(
        "PUT",
        `/app-bars/${this.parentRef.getId()}/actions`,
        formData
      );
    } catch (err) {
      throwError(err, Error_Name.SAVE_ERR);
    }
  }
}
