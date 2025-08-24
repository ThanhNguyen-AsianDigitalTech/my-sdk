import { ASConfigObject } from "../ASConfigObject";
import { ASObjectList } from "../ASObjectList";
import { ASProperty } from "../ASProperty";
import { ERROR_MESSAGES } from "../error-handler/ErrorConstants";
import { ASAppHeaderTitleAlignment } from "../main/types";

type PropertiesConfig = {
  [key: string]: any;
};

export class ASAppHeaderTitle {
  private title: string;
  private alignment: ASAppHeaderTitleAlignment;
  //   private typography: string;
  private properties: ASObjectList<ASProperty> = new ASObjectList<ASProperty>;

  public setTitle(title: string) {
    this.title = title;
  }

  public getTitle() {
    return this.title;
  }

  //   public setTypography(typography: string) {
  //     const currentTheme = AppStudioSDK.getAppManager()
  //       .getCurrentApp()
  //       .getApplicationConfig()
  //       .getAppTheme();

  //     const typoStyle = currentTheme
  //       .getTypography()
  //       .getTextStyles()
  //       .find((typo) => typo.getName() === typography);

  //     if (!typoStyle) {
  //       throw new Error(ERROR_MESSAGES.INVALID_TYPOGRAPHY_NAME);
  //     } else {
  //       this.typography = typoStyle.getName();
  //       this.setProperty("fontSize", typoStyle.getFontSize());
  //       this.setProperty("color", typoStyle.getColor());
  //       this.setProperty("fontFamily", typoStyle.getFontFamily());
  //       this.setProperty("fontWeight", typoStyle.getFontWeight());
  //       this.setProperty("letterSpacing", typoStyle.getLetterSpacing());

  //       if (typoStyle.getItalic()) {
  //         this.setProperty("fontStyle", "italic");
  //       }

  //       if (typoStyle.getUnderline()) {
  //         this.setProperty("textDecorationLine", "underline");
  //       }
  //     }
  //   }

  //   public getTypography() {
  //     return this.typography;
  //   }

  public setAlignment(alignment: ASAppHeaderTitleAlignment) {
    this.alignment = alignment;
  }

  public getAlignment() {
    return this.alignment;
  }

  public setProperty(
    name: string,
    value: string | number | boolean | ASConfigObject | any[]
  ) {
    try {
      const findProperty = this.properties.getItemByName(name);

      if (!findProperty) {
        throw new Error(ERROR_MESSAGES.PROPERTY_NOT_FOUND.replace('${property}', name));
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
    } catch (err) {}
  }

  public getProperties() {
    return this.properties;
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
}
