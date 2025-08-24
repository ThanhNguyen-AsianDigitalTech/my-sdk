import { ASConfigObject } from "./ASConfigObject";
import { ASObject } from "./ASObject";
import { ASObjectList } from "./ASObjectList";
import { ASProperty } from "./ASProperty";
import { ERROR_MESSAGES, Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";
import ASBottomTabNavigationLibrary from "./main/ASBottomTabNavigationLibrary";

type PropertiesConfig = {
  [key: string]: any;
};

export class ASBottomTabNavigator extends ASObject {
  private properties: ASObjectList<ASProperty> = new ASObjectList<ASProperty>();
  private tabs: ASObjectList<string> = new ASObjectList<string>();
  private template: string;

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
      throwError(err, Error_Name.SET_PROPERTY_ERR);
    }
  }

  public addTabs = (screenName: string) => {
    this.tabs.addItem(screenName);
  };

  public getTabs = () => {
    return this.tabs;
  };

  public getAllProperties = () => {
    return this.properties;
  };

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

  public getProperties = (withNullValues: boolean = false): ASConfigObject => {
    const propertyObject: PropertiesConfig = {};

    for (const property of this.properties) {
      const value = property.getValue()?.value;
      if (!property.getIsStyleProp() && (withNullValues || value !== null)) {
        propertyObject[property.getName()] = property.getValue()?.value;
      }
    }
    return propertyObject;
  };

  public getTemplate = () => {
    return this.template;
  };

  public setTemplate = (template: string) => {
    this.template = template;
  };

  public switchTemplate = (template: string) => {
    const navigatorTemplate =
      ASBottomTabNavigationLibrary.cloneByName(template);
    this.properties.clear();
    for (const prop of navigatorTemplate.getAllProperties()) {
      const property = new ASProperty();
      property.setName(prop.getName());
      property.setValue(prop.getValue());
      property.setValueList(prop.getValueList());
      property.setIsStyleProp(prop.getIsStyleProp());
      property.setType(prop.getType());
      property.setStyleProp(prop.getStyleProp());

      this.properties.addItem(property);
    }
    this.template = template;
  };
}
