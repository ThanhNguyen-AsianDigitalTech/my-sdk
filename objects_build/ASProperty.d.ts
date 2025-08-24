import { ASConfigObject } from "./ASConfigObject";
import { ASWidget } from "./ASWidget";
export declare enum ASPropertySubCategory {
    VISIBILITY = "Visibility",
    STYLING = "Styling",
    PADDING = "Padding",
    TEXT = "Text"
}
export declare class ASProperty {
    private type;
    private value;
    private valueList;
    private widget;
    private isStyleProp;
    private styleProp;
    private propertyParameterMapping;
    private category;
    private subCategory;
    private isLocked;
    private isInherited;
    private id;
    private name;
    private description;
    private parentRef;
    getParentRef(): ASWidget;
    setParentRef(value: ASWidget): void;
    setDescription: (description: string) => void;
    getDescription: () => string;
    getName: () => string;
    setName(name: string): void;
    setId: (id: string) => void;
    getId: () => string;
    setStyleProp: (styleProp: string) => void;
    setSubCategory: (subCategory: ASPropertySubCategory) => void;
    getSubCategory: () => ASPropertySubCategory;
    getCategory: () => string;
    setCategory: (category: string) => void;
    setIsLocked: (isLocked: boolean) => void;
    getIsLocked: () => boolean;
    setIsInherited: (isInherited: boolean) => void;
    getIsInherited: () => boolean;
    getStyleProp: () => string;
    setIsStyleProp: (isStyleProp: boolean) => void;
    getIsStyleProp: () => boolean;
    setType: (type: string) => void;
    getType: () => string;
    setValue: (value: ASConfigObject) => void;
    getValue: (decode?: boolean) => ASConfigObject;
    setValueList: (valueList: string[]) => void;
    getValueList: () => string[];
    setWidget: (widget: string) => void;
    getWidget: () => string;
    setPropertyParameterMapping: (parameterMapping: ASConfigObject) => void;
    getPropertyParameterMapping: () => ASConfigObject;
}
