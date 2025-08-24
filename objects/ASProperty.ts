import { ASUtils } from ".";
import { ASConfigObject } from "./ASConfigObject";
import { ASWidget } from "./ASWidget";

/* eslint-disable no-unused-vars */
export enum ASPropertySubCategory {
  VISIBILITY = "Visibility",
  STYLING = "Styling",
  PADDING = "Padding",
  TEXT = "Text",
}
export class ASProperty {
  private type: string;
  private value: ASConfigObject;
  private valueList: string[] = [];
  private widget: string;
  private isStyleProp: boolean;
  private styleProp: string;
  private propertyParameterMapping: ASConfigObject = {};
  private category: string;
  private subCategory: ASPropertySubCategory;
  private isLocked: boolean = false;
  private isInherited: boolean = false;
  private id: string;
  private name: string;
  private description: string;
  private parentRef: ASWidget;

  public getParentRef() {
    return this.parentRef;
  }

  public setParentRef(value: ASWidget) {
    this.parentRef = value;
  }

  public setDescription = (description: string) => {
    this.description = description;
  };

  public getDescription = (): string => {
    return this.description;
  };

  public getName = () => {
    return this.name;
  };

  public setName(name: string) {
    this.name = name;
  }

  public setId = (id: string) => {
    this.id = id;
  };

  public getId = () => {
    return this.id;
  };

  public setStyleProp = (styleProp: string) => {
    this.styleProp = styleProp;
  };

  public setSubCategory = (subCategory: ASPropertySubCategory) => {
    this.subCategory = subCategory;
  };

  public getSubCategory = () => {
    return this.subCategory;
  };

  public getCategory = () => {
    return this.category;
  };

  public setCategory = (category: string) => {
    this.category = category;
  };

  public setIsLocked = (isLocked: boolean) => {
    this.isLocked = isLocked;
  };

  public getIsLocked = () => {
    return this.isLocked;
  };

  public setIsInherited = (isInherited: boolean) => {
    this.isInherited = isInherited;
  };

  public getIsInherited = () => {
    return this.isInherited;
  };

  public getStyleProp = (): string => {
    return this.styleProp;
  };

  public setIsStyleProp = (isStyleProp: boolean) => {
    this.isStyleProp = isStyleProp;
  };

  public getIsStyleProp = (): boolean => {
    return this.isStyleProp;
  };

  public setType = (type: string) => {
    this.type = type;
  };

  public getType = (): string => {
    return this.type;
  };

  public setValue = (value: ASConfigObject) => {
    if (!this.parentRef) {
      this.value = value;
      return;
    }
    const propertyValue = value.value;
    if (ASUtils.isDataMappingEncoded("", propertyValue)) {
      this.getParentRef().getDependencyGraph() &&
        this.getParentRef()
          .getDependencyGraph()
          .removePropertyConnectionNode(this);
      this.value = value;
      this.getParentRef().getDependencyGraph() &&
        this.getParentRef()
          .getDependencyGraph()
          .addPropertyReference(
            this.getParentRef().getScreenRef().getId(),
            this,
            "reference"
          );
    } else {
      const encoded = ASUtils.encodeDataMapping(
        "",
        propertyValue,
        undefined,
        this.parentRef.getScreenRef()
      );
      this.getParentRef().getDependencyGraph() &&
        this.getParentRef()
          .getDependencyGraph()
          .removePropertyConnectionNode(this);
      this.value = {
        value: encoded.dataMap,
      };
      this.getParentRef().getDependencyGraph() &&
        this.getParentRef()
          .getDependencyGraph()
          .addPropertyReference(
            this.getParentRef().getScreenRef().getId(),
            this,
            "reference"
          );
    }
  };

  public getValue = (decode: boolean = true): ASConfigObject => {
    if (!this.parentRef) {
      return this.value;
    }
    if (decode) {
      const result: ASConfigObject = {};
      const decoded = ASUtils.decodeDataMapping(
        "",
        this.value.value,
        undefined,
        this.parentRef.getScreenRef()
      );
      result["value"] = decoded.dataMap;
      return result;
    } else {
      return this.value;
    }
  };

  public setValueList = (valueList: string[]) => {
    this.valueList = valueList;
  };

  public getValueList = (): string[] => {
    return this.valueList;
  };

  public setWidget = (widget: string) => {
    this.widget = widget;
  };

  public getWidget = (): string => {
    return this.widget;
  };

  public setPropertyParameterMapping = (parameterMapping: ASConfigObject) => {
    this.propertyParameterMapping = parameterMapping;
  };

  public getPropertyParameterMapping = (): ASConfigObject => {
    return this.propertyParameterMapping;
  };
}
