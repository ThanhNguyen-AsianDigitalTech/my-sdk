import { ASAppHeader } from "../app-header/ASAppHeader";
import { ASAppHeaderAction } from "../app-header/ASAppHeaderAction";
import { ASObjectList } from "../ASObjectList";
import { ASProperty } from "../ASProperty";
import { ERROR_MESSAGES } from "../error-handler/ErrorConstants";
import { v4 as uuidV4 } from "uuid";

export class ASAppHeaderManager extends ASObjectList<ASAppHeader> {
  private includeAppHeader: boolean = false;

  public setIncludeAppHeader(includeAppHeader: boolean) {
    this.includeAppHeader = includeAppHeader;
  }

  public getIncludeAppHeader() {
    return this.includeAppHeader;
  }

  public clone(template: string) {
    const appHeaderTemplate = this.getItems().find(
      (header) => header.getTemplate() === template
    );

    if (!appHeaderTemplate) {
      throw new Error(ERROR_MESSAGES.INVALID_APP_HEADER_TEMPLATE);
    } else {
      //cloning base data
      const appHeaderInstance = new ASAppHeader();
      appHeaderInstance.setId(uuidV4());
      appHeaderInstance.setIsEnabled(true);
      appHeaderInstance.setTemplate(appHeaderTemplate.getTemplate());
      appHeaderInstance.setIsDefault(appHeaderTemplate.getIsDefault());

      //cloning app header styles
      for (const prop of appHeaderTemplate.getProperties()) {
        const property = new ASProperty();
        property.setName(prop.getName());
        property.setValue(prop.getValue());
        property.setValueList(prop.getValueList());
        property.setIsStyleProp(prop.getIsStyleProp());
        property.setType(prop.getType());
        property.setStyleProp(prop.getStyleProp());

        appHeaderInstance.getProperties().addItem(property);
      }

      //cloning back button info
      const templateBackButton = appHeaderTemplate.getBackButton();
      appHeaderInstance.getBackButton().setIcon(templateBackButton.getIcon());
      appHeaderInstance.getBackButton().setColor(templateBackButton.getColor());
      appHeaderInstance
        .getBackButton()
        .setIsEnabled(templateBackButton.getIsEnabled());
      appHeaderInstance.getBackButton().setSize(templateBackButton.getSize());
      appHeaderInstance.getBackButton().setIsLargerBackButton(templateBackButton.getIsLargerBackButton());

      //cloning header title info
      const templateTitle = appHeaderTemplate.getHeaderTitle();
      appHeaderInstance.setHeaderTitle(
        templateTitle.getTitle(),
        templateTitle.getAlignment()
      );

      //cloning header title properties
      for (const prop of templateTitle.getProperties()) {
        const property = new ASProperty();
        property.setName(prop.getName());
        property.setValue(prop.getValue());
        property.setValueList(prop.getValueList());
        property.setIsStyleProp(prop.getIsStyleProp());
        property.setType(prop.getType());
        property.setStyleProp(prop.getStyleProp());

        appHeaderInstance.getHeaderTitle().getProperties().addItem(property);
      }

      //cloning actions
      for (const action of appHeaderTemplate.getActions()) {
        const actionInstance = new ASAppHeaderAction();
        actionInstance.setAlignment(action.getAlignment());
        actionInstance.setColor(action.getColor());
        actionInstance.setIcon(action.getIcon());
        actionInstance.setSize(action.getSize());
        actionInstance.setParentRef(appHeaderInstance);

        for (const event of action.getEvents()) {
          const eventInstance = actionInstance.setEvent(
            event.getEvent(),
            event.getEventHandlerType(),
            event.getEventHandlerName()
          );

          if (event?.getDataMapping()) {
            for (const key in event?.getDataMapping) {
              if (event?.getDataMapping.hasOwnProperty(key)) {
                const valueObject = event?.getDataMapping()[key] as any;
                eventInstance.setDataMapping(key, valueObject?.value);
              }
            }
          }
        }

        appHeaderInstance.getActions().addItem(actionInstance);
      }

      return appHeaderInstance;
    }
  }
}
