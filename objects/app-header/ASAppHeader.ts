import { ASConfigObject } from "../ASConfigObject";
import { ASObject } from "../ASObject";
import { ASObjectList } from "../ASObjectList";
import { ASProperty } from "../ASProperty";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { ERROR_MESSAGES, Error_Name } from "../error-handler/ErrorConstants";
import { throwError } from "../error-handler/ErrorHandler";
import {
  ASAppHeaderActionAlignments,
  ASAppHeaderTitleAlignment,
} from "../main/types";
import { ASAppHeaderAction } from "./ASAppHeaderAction";
import { ASAppHeaderBackButton } from "./ASAppHeaderBackButton";
import { ASAppHeaderTitle } from "./ASAppHeaderTitle";

type PropertiesConfig = {
  [key: string]: any;
};

export class ASAppHeader extends ASObject {
  private isEnabled: boolean = true;
  private properties: ASObjectList<ASProperty> = new ASObjectList<ASProperty>();
  private backButton: ASAppHeaderBackButton = new ASAppHeaderBackButton(this);
  private actions: ASObjectList<ASAppHeaderAction> =
    new ASObjectList<ASAppHeaderAction>();
  private template: string;
  private title: ASAppHeaderTitle = new ASAppHeaderTitle();
  private isDefault: boolean;

  public setIsEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  public getIsEnabled(): boolean {
    return this.isEnabled;
  }

  public setProperty(
    name: string,
    value: string | number | boolean | ASConfigObject | any[]
  ) {
    try {
      const findProperty = this.properties.getItemByName(name);

      if (!findProperty) {
        throw new Error(
          ERROR_MESSAGES.PROPERTY_NOT_FOUND.replace("${property}", name)
        );
      } else {
        if (
          findProperty.getType() === "valueList" &&
          !findProperty.getValueList().includes(value as string)
        ) {
          throw new Error(ERROR_MESSAGES.WDGT_PRP_VLUE_INCRCT);
        }

        const valueObj = {
          value: value,
        };
        findProperty.setValue(valueObj);
      }
    } catch (err) {
      throwError(err, Error_Name.APPHEADER_SET_PROPERTY_ERR);
    }
  }

  public getProperties() {
    return this.properties;
  }

  public getBackButton(): ASAppHeaderBackButton {
    return this.backButton;
  }

  public getActions() {
    return this.actions;
  }

  public async addAction(
    alignment: ASAppHeaderActionAlignments,
    icon: string | File,
    size: number = 24,
    color: string = "#000000"
  ) {
    try {
      const actionItem = new ASAppHeaderAction();
      actionItem.setParentRef(this);
      actionItem.setAlignment(alignment);
      actionItem.setSize(size);
      actionItem.setColor(color);

      const formData = new FormData();
      formData.set("id", actionItem.getId());
      formData.set("color", actionItem.getColor());
      formData.set("size", String(actionItem.getSize()));
      formData.set("alignment", actionItem.getAlignment());

      if (typeof icon === "string") {
        formData.set("icon", icon);
      }

      if (icon instanceof File) {
        formData.set("file", icon);
      }

      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "PUT",
        `/app-bars/${this.getId()}/actions`,
        formData
      );

      const resItem = data.data.actions.find(
        (action: any) => action.id === actionItem.getId()
      );
      actionItem.setIcon(resItem.icon);

      this.actions.addItem(actionItem);
      return actionItem;
    } catch (err) {
      throwError(err, Error_Name.ADD_ACTION_ERR);
    }

    // action.setParentRef(this)
    // this.actions.addItem(action);
    // return action;
  }

  public removeAction(id: string) {
    this.actions.deleteItemById(id);
  }

  public getTemplate() {
    return this.template;
  }

  public setTemplate(template: string) {
    this.template = template;
  }

  public getHeaderTitle() {
    return this.title;
  }

  public setHeaderTitle(
    title: string,
    alignment: ASAppHeaderTitleAlignment = "LEFT"
  ) {
    this.title.setTitle(title);
    this.title.setAlignment(alignment);
  }

  public setIsDefault(isDefault: boolean) {
    this.isDefault = isDefault;
  }

  public getIsDefault() {
    return this.isDefault;
  }

  public getStyleProperties = (
    withNullValues: boolean = false
  ): ASConfigObject => {
    const propertyObject: PropertiesConfig = {};

    for (const property of this.properties) {
      const value = property.getValue()?.value;
      if (
        property.getIsStyleProp() &&
        property.getStyleProp() !== "null" &&
        (withNullValues || value !== null)
      ) {
        if (!propertyObject[property.getStyleProp()]) {
          propertyObject[property.getStyleProp()] = {};
        }
        propertyObject[property.getStyleProp()][property.getName()] =
          property.getValue()?.value;
      } else if (
        property.getIsStyleProp() &&
        property.getStyleProp() === "null" &&
        (withNullValues || value !== null)
      ) {
        propertyObject[property.getName()] = property.getValue()?.value;
      }
    }

    return propertyObject;
  };

  public async save() {
    try {
      const payload = this.getPayload();

      const client = await AppStudioSDK.getApiClient();
      await client.callApi("PATCH", `/app-bars/${this.id}/`, payload);
    } catch (err) {
      throwError(err, Error_Name.SAVE_ERR);
    }
  }

  public getPayload() {
    const payload = {
      id: this.getId(),
      properties: Array.from(this.getProperties()),
      backButton: {
        isEnabled: this.getBackButton().getIsEnabled(),
        icon: this.getBackButton().getIcon(),
        color: this.getBackButton().getColor(),
        size: this.getBackButton().getSize(),
        isLargerBackButton: this.getBackButton().getIsLargerBackButton(),
      },
      actions: Array.from(this.getActions()).map((action) => ({
        id: action.getId(),
        icon: action.getIcon(),
        size: action.getSize(),
        color: action.getColor(),
        alignment: action.getAlignment(),
        events: Array.from(action.getEvents()).map((event) => ({
          id: event.getId(),
          event: event.getEvent(),
          eventHandlerType: event.getEventHandlerType(),
          eventHandler: event.getEventHandlerId(),
          dataMapping: event.getDataMapping(false),
          errorMessage: event.getErrorMessage(),
        })),
      })),
      template: this.getTemplate(),
      headerTitle: {
        title: this.getHeaderTitle().getTitle(),
        alignment: this.getHeaderTitle().getAlignment(),
        properties: Array.from(this.getHeaderTitle().getProperties()),
      },
      isDefault: this.getIsDefault(),
    };

    return payload;
  }
}
