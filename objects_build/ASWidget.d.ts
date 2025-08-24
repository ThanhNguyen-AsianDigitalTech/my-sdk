import { ASConfigObject } from "./ASConfigObject";
import { ASDesignReference } from "./ASDesignReference";
import { ASEvent } from "./ASEvent";
import { ASObject } from "./ASObject";
import { ASProperty } from "./ASProperty";
import { ASValidationRule } from "./ASValidationRule";
import { ASScreen } from "./ASScreen";
import { ASVariable } from "./ASVariable";
import { ASDataTypes, ASEventHandlerTypes, ASValidationTypes, EventTypes } from "./main/types";
type PropertiesConfig = {
    [key: string]: any;
};
export declare class ASWidget extends ASObject {
    private type;
    private category;
    private dataType;
    private designReferences;
    private events;
    private icon;
    private isUserWidget;
    private parent;
    private properties;
    private validationRules;
    private widgets;
    private wrapper;
    private dataMapping;
    private hasParentForm;
    private order;
    private screenRef;
    private variable;
    private supportedValidationRules;
    private metadata;
    constructor(type: string);
    getMetadata(): ASConfigObject;
    setMetadata(attribute: string, value: string): void;
    setParent: (parent: string) => void;
    getParent: () => string;
    setHasParentForm: (hasParentForm: boolean) => void;
    getHasParentForm: () => boolean;
    setOrder: (order: number) => void;
    getOrder: () => number;
    getDataType: () => ASDataTypes;
    getDataMapping: () => ASConfigObject;
    setDataMapping: (map: ASConfigObject) => void;
    setDataType: (dataType: ASDataTypes) => void;
    getType: () => string;
    setType: (type: string) => void;
    getWidgets: () => ASWidget[];
    setWidgets: (widgets: ASWidget[]) => void;
    setCategory: (category: string) => void;
    getCategory: () => string;
    setIsUserWidget: (isUserWidget: boolean) => void;
    getIsUserWidget: () => boolean;
    setScreenRef: (screen: ASScreen) => void;
    getScreenRef: () => ASScreen;
    getVariable: () => ASVariable;
    setVariable: (name: string) => void;
    private checkPropertyValueExist;
    private checkAccessibilityExist;
    private handleWrapper;
    addWidget: (type: string, label?: string, name?: string) => Promise<ASWidget>;
    getValidations: () => ASValidationRule[];
    addValidationRule: (type: ASValidationTypes, errorMessage?: string, rule?: string | number, preCondition?: string) => ASValidationRule;
    removeValidationRule: (type: ASValidationTypes) => ASValidationRule[];
    setDesignReference: (reference: string) => void;
    getDesignReference: () => ASDesignReference[];
    setEvent: (eventType: EventTypes, handlerType: ASEventHandlerTypes, handler: string, eventId?: string) => ASEvent;
    getEvents: () => ASEvent[];
    getIcon: () => string;
    setIcon: (icon: string) => void;
    /**
     * Retrieves the style properties of the widget.
     * @returns {ASConfigObject} The style properties object.
     */
    getStyleProperties: (withNullValues?: boolean) => ASConfigObject;
    getAllProperties: () => ASProperty[];
    getPropertyById: (id: string) => ASProperty | undefined;
    getProperties: (withNullValues?: boolean) => ASConfigObject;
    getPropertyByName: (name: string) => PropertiesConfig;
    setWrapper: (wrapper: string) => void;
    getWrapper: () => string;
    addProperty: (name: string, value: ASConfigObject, isStyleProp?: boolean, styleProp?: string, type?: string, widget?: string, valueList?: string[]) => ASProperty;
    setProperty: (name: string, value: string | number | boolean | ASConfigObject | any[], styleProp?: string) => void;
    private getAllColorsInPropertyValue;
    replaceAllProperties: (properties: ASProperty[]) => void;
    addUserJourney(userJourneyName: string, eventType?: EventTypes): Promise<any>;
    addItem: (widget: ASWidget) => void;
    /**
  //  * Generates a unique name for a widget.
  //  * @param widgetType - The type of the widget.
  //  * @returns A unique name for the widget.
  //  */
    private generateUniqueWidgetName;
    removeEvent: (id: string) => void;
    setSupportedValidationRules: (supportedRules: string[]) => void;
    getSupportedValidationRules: () => string[];
    generateTestCaseDefinition: () => void;
}
export {};
