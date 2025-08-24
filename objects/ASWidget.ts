import { ASConfigObject } from "./ASConfigObject";
import { ASDesignReference } from "./ASDesignReference";
import { ASEvent } from "./ASEvent";
import { ASObject } from "./ASObject";
import { ASProperty } from "./ASProperty";
import { ASValidationRule } from "./ASValidationRule";
import { ERROR_MESSAGES, Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import {
  NON_COMPOSITE_WIDGETS,
  PLACEHOLDER_TXT,
  VALIDATION_MSGS,
  WIDGET_TYPES,
} from "./assets/constants";
import { ASUserJourneyNodeType } from "./ASUserJourney";
import {
  ASClientEnvironmentEnum,
  ASDataTypeEnum,
  ASWidgetTypes,
} from "./main/enums";
import { ASScreen } from "./ASScreen";
import { ASVariable } from "./ASVariable";
import {
  ASDataTypes,
  ASEventHandlerTypes,
  ASValidationTypes,
  EventTypes,
} from "./main/types";
import { ASUtils } from "./main/ASUtils";
import ASWidgetLibrary from "./main/ASWidgetLibrary";
import { ASObjectList } from "./ASObjectList";
import { ASTestCase } from "./test-suite/ASTestCase";

type PropertiesConfig = {
  [key: string]: any;
};
export class ASWidget extends ASObject {
  private type: string;
  private category: string;
  private dataType: ASDataTypes;
  private designReferences: ASDesignReference[] = [];
  private events: ASObjectList<ASEvent> = new ASObjectList();
  private icon: string;
  private isUserWidget: boolean = false;
  private parent: string;
  private properties: ASProperty[] = [];
  private validationRules: ASValidationRule[] = [];
  private widgets: ASWidget[] = [];
  private wrapper: string;
  private dataMapping: ASConfigObject = {};
  private hasParentForm: boolean;
  private order: number = 0;
  private screenRef: ASScreen;
  private variable: ASVariable;
  private supportedValidationRules: string[] = [];
  private metadata: ASConfigObject = {};

  constructor(type: string) {
    super();
    this.type = type;
    this.setName(this.generateUniqueWidgetName(type));
  }

  public getMetadata() {
    return this.metadata;
  }

  public setMetadata(attribute: string, value: string) {
    this.metadata[attribute] = value;
  }

  public setParent = (parent: string) => {
    this.parent = parent;
  };

  public getParent = () => {
    return this.parent;
  };

  public setHasParentForm = (hasParentForm: boolean) => {
    this.hasParentForm = hasParentForm;
  };

  public getHasParentForm = () => {
    return this.hasParentForm;
  };

  public setOrder = (order: number) => {
    this.order = order;
  };

  public getOrder = (): number => {
    return this.order;
  };

  public getDataType = (): ASDataTypes => {
    return this.dataType;
  };

  public getDataMapping = () => {
    return this.dataMapping;
  };

  public setDataMapping = (map: ASConfigObject) => {
    this.dataMapping = map;
  };

  public setDataType = (dataType: ASDataTypes) => {
    this.dataType = dataType;
  };

  public getType = () => {
    return this.type;
  };

  public setType = (type: string) => {
    this.type = type;
  };

  public getWidgets = (): ASWidget[] => {
    return this.widgets;
  };

  public setWidgets = (widgets: ASWidget[]) => {
    this.widgets = widgets;
  };

  public setCategory = (category: string) => {
    this.category = category;
  };

  public getCategory = () => {
    return this.category;
  };

  public setIsUserWidget = (isUserWidget: boolean) => {
    this.isUserWidget = isUserWidget;
  };

  public getIsUserWidget = () => {
    return this.isUserWidget;
  };

  public setScreenRef = (screen: ASScreen) => {
    this.screenRef = screen;
  };

  public getScreenRef = () => {
    return this.screenRef;
  };

  public getVariable = () => {
    return this.variable;
  };

  public setVariable = (name: string) => {
    try {
      const variable = AppStudioSDK.getAppManager()
        .getCurrentApp()
        .getVariableList()
        .getItemByName(name);

      if (!this.dataType)
        throw new Error(
          ERROR_MESSAGES.DATA_TYPE_NT_EXIST.replace(
            "${widget}",
            this.getName()
          ).replace("${variable}", `{${name}}`)
        );
      if (!variable)
        throw new Error(
          ERROR_MESSAGES.VAR_NOT_FOUND.replace("${variable}", `{${name}}`)
        );

      if (this.dataType !== variable.getDataType())
        throw new Error(
          ERROR_MESSAGES.DATA_TYPE_NT_MATCH.replace(
            "${widget}",
            this.getName()
          ).replace("${variable}", `{${name}}`)
        );

      this.variable = variable;
    } catch (err) {
      throw throwError(err, Error_Name.SET_VAR_ERR);
    }
  };

  private checkPropertyValueExist = (value: any) => {
    if (
      value !== "" &&
      value !== null &&
      value !== "null" &&
      value !== undefined &&
      value !== undefined
    ) {
      return true;
    }
    return false;
  };

  private checkAccessibilityExist = (widgetProperties: ASProperty[]) => {
    if (
      widgetProperties.some(
        (prop) =>
          prop.getName() === "accessibilityLabel" &&
          !this.checkPropertyValueExist(prop.getValue().value)
      )
    ) {
      return true;
    }
    return false;
  };

  private handleWrapper = async (wrapper: string) => {
    const cloneWrapper: ASWidget = await ASWidgetLibrary.cloneBaseWidget(
      wrapper
    );
    const wrapperName = this.generateUniqueWidgetName(wrapper);
    cloneWrapper.setName(wrapperName);
    cloneWrapper.setScreenRef(this.screenRef);
    return cloneWrapper;
  };

  public addWidget = async (type: string, label?: string, name?: string) => {
    try {
      if (
        this.type === ASWidgetTypes.AS_TAB &&
        type !== ASWidgetTypes.AS_TAB_VIEW
      ) {
        throw new Error(ERROR_MESSAGES.AS_TAB_ERR);
      }

      if (NON_COMPOSITE_WIDGETS.includes(this.type)) {
        throw new Error(
          ERROR_MESSAGES.WIDGET_CANNOT_HAVE_CHILD.replace(
            "${widget}",
            this.type
          )
        );
      }

      const cloneWidget: ASWidget = await ASWidgetLibrary.cloneBaseWidget(type);
      const widgetName = this.generateUniqueWidgetName(type);

      //set screen reference to widget to validation purposes.
      cloneWidget.setScreenRef(this.screenRef);
      cloneWidget.setDependencyGraph(this.getDependencyGraph());
      if (type === ASWidgetTypes.AS_FLOATING_ACTION_BUTTON)
        this.screenRef.getWidgetList().addItem(cloneWidget);

      //set default data type as string for Form category
      if (
        cloneWidget.getCategory() === "Form" &&
        cloneWidget.getType() !== ASWidgetTypes.AS_FORM
      ) {
        cloneWidget.setDataType(ASDataTypeEnum.STRING);
      }

      // Set the widget name, if we get third parameter as widget name we set as name otherwise setting auto generated name
      cloneWidget.setName(name ? name : widgetName);
      if (label) {
        cloneWidget.setProperty("label", label);
      }

      cloneWidget.setOrder(this.widgets.length);
      //check widget have wrapper
      if (!cloneWidget.getWrapper()) {
        this.widgets.push(cloneWidget);
      } else {
        const wrapper = cloneWidget.getWrapper();
        if (wrapper === ASWidgetTypes.AS_FORM) {
          const isFormExist = this.screenRef
            .getWidgetList()
            .isFormWidgetExist();

          if (isFormExist) {
            this.widgets.push(cloneWidget);
          } else {
            this.widgets.push(cloneWidget);
            const cloneWrapper = await this.handleWrapper(wrapper);
            if (this.screenRef.getWidgetList().getRootContainer()) {
              cloneWrapper.widgets = [
                ...this.screenRef
                  .getWidgetList()
                  .getRootContainer()
                  .getWidgets(),
              ];
              this.screenRef.getWidgetList().getRootContainer().widgets = [
                cloneWrapper,
              ];
            } else {
              cloneWrapper.addItem(cloneWidget);
              this.widgets = [cloneWrapper];
            }
          }
        } else {
          const cloneWrapper = await this.handleWrapper(wrapper);
          cloneWrapper.widgets.push(cloneWidget);
          this.widgets.push(cloneWrapper);
        }
      }
      return cloneWidget;
    } catch (err) {
      throw throwError(err, Error_Name.ADD_WIDGET_ERR);
    }
  };

  public getValidations = () => {
    return this.validationRules;
  };

  public addValidationRule = (
    type: ASValidationTypes,
    errorMessage?: string,
    rule: string | number = "",
    preCondition: string = ""
  ): ASValidationRule => {
    try {
      if (!this.supportedValidationRules.includes(type)) {
        throw new Error(
          ERROR_MESSAGES.INVALID_VALIDATION_RULE.replace(
            "${validationRule}",
            type
          ).replace("${widget}", this.getType())
        );
      }

      const validation = new ASValidationRule();
      validation.setType(type);
      if (errorMessage) {
        validation.setErrorMessage(errorMessage);
      } else if (type !== "regex") {
        const labelProperty = this.properties.find(
          (property) => property.getName() === "label"
        );
        const labelValue = labelProperty?.getValue()?.value;
        let validationMessage = "";
        switch (type) {
          case "required":
            validationMessage = labelValue + " " + VALIDATION_MSGS.REQUIRED;
            break;
          case "min":
            validationMessage = VALIDATION_MSGS.MIN + " " + rule;
            break;
          case "max":
            validationMessage = VALIDATION_MSGS.MAX + " " + rule;
            break;
          case "email":
            validationMessage = VALIDATION_MSGS.EMAIL;
            break;
          default:
            validationMessage = VALIDATION_MSGS.REQUIRED;
        }
        validation.setErrorMessage(validationMessage);
      }
      validation.setRule(rule);
      validation.setPreCondition(preCondition);

      this.validationRules.push(validation);

      return validation;
    } catch (err) {
      throw throwError(err, Error_Name.ADD_VALIDATION_RULE);
    }
  };

  public removeValidationRule = (type: ASValidationTypes) => {
    this.validationRules = this.validationRules.filter(
      (validation) => validation.getType() !== type
    );
    return this.validationRules;
  };

  public setDesignReference = (reference: string) => {
    const designRef = new ASDesignReference();
    designRef.setReference(reference);

    this.designReferences.push(designRef);
  };

  public getDesignReference = () => {
    return this.designReferences;
  };

  public setEvent = (
    eventType: EventTypes,
    handlerType: ASEventHandlerTypes,
    handler: string,
    eventId: string = ""
  ): ASEvent => {
    try {
      const event = new ASEvent(eventType, handlerType, handler);
      event.addScreenRef(this.screenRef);
      event.setParentRef(this);
      eventId && event.setId(eventId);
      this.events.addItem(event);
      this.screenRef
        .getDependencyGraph()
        .addEventReference(this.screenRef.getId(), event, "direct");
      return event;
    } catch (err) {
      throw throwError(err, Error_Name.SET_EVENT_ERR);
    }
  };

  public getEvents = (): ASEvent[] => {
    return Array.from(this.events);
  };

  public getIcon = () => {
    return this.icon;
  };

  public setIcon = (icon: string) => {
    this.icon = icon;
  };

  /**
   * Retrieves the style properties of the widget.
   * @returns {ASConfigObject} The style properties object.
   */
  public getStyleProperties = (
    withNullValues: boolean = false
  ): ASConfigObject => {
    const propertyObject: PropertiesConfig = {};

    // Get the theme manager and the current theme
    // const themeManager = AppStudioSDK.getThemeManager();
    // const currentTheme = themeManager.getTheme();
    // const typographySettings = currentTheme.getTypography();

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

  // public getAllProperties = async (
  //   internalProcess: boolean = false
  // ): Promise<ASProperty[]> => {
  //   if (!internalProcess) {
  //     const clonedAllProperties: ASProperty[] =
  //       await ASWidgetLibrary.getWidgetPropertiesByType(this.type);

  //     clonedAllProperties.forEach((clonedProp) => {
  //       const isExist = this.properties.some(
  //         (props) =>
  //           props.getName() === clonedProp.getName() &&
  //           props.getType() === clonedProp.getType() &&
  //           props.getIsStyleProp() === clonedProp.getIsStyleProp() &&
  //           props.getStyleProp() === clonedProp.getStyleProp()
  //       );

  //       if (!isExist) {
  //         this.properties.push(clonedProp);
  //       }
  //     });
  //   }

  //   return this.properties;
  // };

  public getAllProperties = () => {
    return this.properties;
  };

  public getPropertyById = (id: string) => {
    return this.properties.find((p) => p.getId() === id);
  };

  public getProperties = (withNullValues: boolean = false): ASConfigObject => {
    const propertyObject: PropertiesConfig = {};

    for (const property of this.properties) {
      const value = property.getValue()?.value;
      if (!property.getIsStyleProp() && (withNullValues || value !== null)) {
        propertyObject[property.getName()] = property.getValue()?.value;
      }
    }
    if (this.name) {
      propertyObject["name"] = this.name;
    }
    return propertyObject;
  };

  public getPropertyByName = (name: string) => {
    const propertyObject: PropertiesConfig = {};

    for (const property of this.properties) {
      if (property.getName() === name) {
        if (property.getIsStyleProp()) {
          if (!propertyObject[property.getStyleProp()]) {
            propertyObject[property.getStyleProp()] = {};
          }
          propertyObject[property.getStyleProp()][property.getName()] =
            property.getValue()?.value;
        } else {
          propertyObject[property.getName()] = property.getValue()?.value;
        }
      }
    }
    return propertyObject;
  };

  public setWrapper = (wrapper: string) => {
    this.wrapper = wrapper;
  };

  public getWrapper = (): string => {
    return this.wrapper;
  };

  public addProperty = (
    name: string,
    value: ASConfigObject,
    isStyleProp?: boolean,
    styleProp?: string,
    type?: string,
    widget?: string,
    valueList?: string[]
  ): ASProperty => {
    const property = new ASProperty();
    property.setParentRef(this);
    type && property.setType(type);
    property.setName(name);
    property.setValue(value);
    widget && property.setWidget(widget);
    if (isStyleProp !== undefined) {
      property.setIsStyleProp(isStyleProp);
    }
    styleProp && property.setStyleProp(styleProp);
    if (valueList && valueList.length > 0) {
      property.setValueList(valueList);
    }
    this.properties.push(property);
    return property;
  };

  public setProperty = (
    name: string,
    value: string | number | boolean | ASConfigObject | any[],
    styleProp: string = "style"
  ) => {
    try {
      const findProperty = this.properties.findIndex(
        (property) =>
          property.getName() === name &&
          (!property.getIsStyleProp() ||
            property.getStyleProp() === styleProp ||
            property.getStyleProp() === "null")
      );

      if (findProperty !== -1) {
        const property = this.properties[findProperty];
        if (
          property.getType() === "valueList" &&
          !property.getValueList().includes(value as string)
        ) {
          throw new Error(ERROR_MESSAGES.WDGT_PRP_VLUE_INCRCT);
        }
        if (
          typeof value === "string" &&
          !value.startsWith("${") &&
          !value.endsWith("}")
        ) {
          if (property.getType() === "string" && typeof value !== "string") {
            throw new Error(
              ERROR_MESSAGES.WDGT_PRP_VLUE_STR_ERR.replace(
                "${property}",
                property.getName()
              )
            );
          }

          if (property.getType() === "boolean" && typeof value !== "boolean") {
            throw new Error(
              ERROR_MESSAGES.WDGT_PRP_VLUE_BOOL_ERR.replace(
                "${property}",
                property.getName()
              )
            );
          }

          if (property.getType() === "number" && typeof value !== "number") {
            throw new Error(
              ERROR_MESSAGES.WDGT_PRP_VLUE_NUM_ERR.replace(
                "${property}",
                property.getName()
              )
            );
          }
        }

        const valueObj = {
          value: value,
        };
        this.properties[findProperty].setValue(valueObj);

        //set default accessibility label
        if (name === "label") {
          if (this.checkAccessibilityExist(this.properties)) {
            this.setProperty(
              "accessibilityLabel",
              ASUtils.sanitizeString(value as string)
            );
          }
        }

        //set default placeholders
        const isPlaceholderAvailable = this.properties.find(
          (property) => property.getName() === "placeholder"
        );
        const isUserDefinedValue = isPlaceholderAvailable?.getValue()?.value;
        if (name === "label" && isPlaceholderAvailable && !isUserDefinedValue) {
          switch (this.type) {
            case WIDGET_TYPES.AS_TEXT_FIELD:
            case WIDGET_TYPES.AS_PASSWORD_FIELD:
              this.setProperty(
                "placeholder",
                `${PLACEHOLDER_TXT.TEXTFIELD} ${value}`
              );
              break;
            case WIDGET_TYPES.AS_DROPDOWN:
              this.setProperty(
                "placeholder",
                `${PLACEHOLDER_TXT.DROPDOWN} ${value}`
              );
              break;
          }
        }
      } else {
        throw new Error(
          ERROR_MESSAGES.WDGT_PRP_NT_FND +
            `property -> ${name} | widget -> ${this.type}`
        );
      }
    } catch (err) {
      throwError(err, Error_Name.WDGT_SET_PRP_ERR);
    }
  };

  private getAllColorsInPropertyValue(value: string) {
    const regex = /colors\.(\w+)/g;
    const matches = [...value.matchAll(regex)];
    return matches.map((match) => match[1]);
  }

  public replaceAllProperties = (properties: ASProperty[]) => {
    this.properties = properties;
  };

  public async addUserJourney(
    userJourneyName: string,
    eventType: EventTypes = "onPress"
  ): Promise<any> {
    const invokedBy = {
      type: "WIDGET",
      name: this.getName(),
      id: this.getId(),
    };
    const currentAsApp = AppStudioSDK.getAppManager().getCurrentApp();
    const returASApp = await currentAsApp.addUserJourney(
      userJourneyName,
      invokedBy
    );

    const currentUserJourney = currentAsApp
      .getUserJourneys()
      .getItemByName(userJourneyName); // currentAsApp.getUserJourneyByName(userJourneyName)
    const userJourneyEntryPointType =
      (currentUserJourney?.entryPoint?.type as ASEventHandlerTypes) ||
      ASUserJourneyNodeType.SCREEN;
    const userJourneyEntryPointName =
      currentUserJourney?.entryPoint?.name || "";
    ASUtils.createMissingInstances(
      userJourneyEntryPointType,
      userJourneyEntryPointName
    );
    const currentEvent = this.setEvent(
      eventType,
      userJourneyEntryPointType,
      userJourneyEntryPointName
    );

    // TODO: Remove hardcode isReactJS()
    const clientEnvironment = ASUtils.getClientEnvironment();
    if (clientEnvironment === ASClientEnvironmentEnum.REACT_JS) {
      const client = await AppStudioSDK.getApiClient();
      await client.callApi("PATCH", `widgets/${this.getId()}`, {
        events: [
          ...Array.from(this.events).map((_event: ASEvent) => {
            return {
              event: _event.getEvent(),
              eventHandlerType: _event.getEventHandlerType(),
              eventHandler: _event.getEventHandlerId(),
              dataMapping: _event.getDataMapping(false),
              errorMessage: _event.getErrorMessage(),
            };
          }),
        ],
        type: this.getType(),
      });
    }

    // TODO: Temperaly return asApp
    return { event: currentEvent, asApp: returASApp };
  }

  public addItem = (widget: ASWidget) => {
    this.widgets.push(widget);
  };

  /**
//  * Generates a unique name for a widget.
//  * @param widgetType - The type of the widget.
//  * @returns A unique name for the widget.
//  */
  private generateUniqueWidgetName = (widgetType: string): string => {
    const randomNumber = Math.floor(100000 + Math.random() * 900000); // Generates a 6-digit random number
    return `${widgetType}-${randomNumber}`;
  };

  public removeEvent = (id: string) => {
    const event = this.events.getItemById(id);
    event && this.getDependencyGraph().removeEventConnectionNode(event);
    this.events.deleteItemById(id);
  };

  public setSupportedValidationRules = (supportedRules: string[]) => {
    this.supportedValidationRules = supportedRules;
  };

  public getSupportedValidationRules = () => {
    return this.supportedValidationRules;
  };

  //use screenRef to put test case into test suite in screen
  public generateTestCaseDefinition = () => {
    const testCases = ASTestCase.createTestCasesForWidget(this);
    if (testCases.length > 0) {
      testCases.forEach((tc) => {
        this.screenRef.getTestSuite().addTestCase(tc);
      });
    }

    // if the current widget is a container widget, we need to generate test cases for its subwidgets as well
    this.getWidgets().forEach((subwidget) => {
      subwidget.generateTestCaseDefinition();
    });
  };
}
