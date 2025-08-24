import { ASScreen } from "./ASScreen";
import { ASWidget } from "./ASWidget";
import { ASUtils } from "./main/ASUtils";
import ASWidgetLibrary from "./main/ASWidgetLibrary";
import { ASStateTypes } from "./main/enums";

export class ASWidgetFactory {
  public static async createFromJson(
    json: any,
    screenRef: ASScreen,
    summary: boolean = false
  ): Promise<ASWidget> {
    const widgetDetails = json;
    const widget = new ASWidget(widgetDetails.type);
    widget.setId(widgetDetails.id);
    widget.setName(widgetDetails.name);
    widget.setDescription(widgetDetails.description || "");
    widget.setLastUpdatedTime(widgetDetails.lastUpdatedTime || "");
    widget.setLastSavedTime(widgetDetails.lastSavedTime || "");
    widget.setOrder(widgetDetails?.order);
    widget.setScreenRef(screenRef);
    widget.setDependencyGraph(screenRef.getDependencyGraph());
    widget.setCategory(widgetDetails?.category);
    const srcMetadata = widgetDetails?.metadata;
    if (srcMetadata) {
      Object.entries(srcMetadata).forEach(([key, value]) => {
        const stringValue = value as string;
        widget.setMetadata(key, stringValue);
      });
    }

    //when initializing widget, we are setting supported validation rules from widget library
    const widgetLibData = ASWidgetLibrary.getWidgetByType(widgetDetails.type);
    widget.setSupportedValidationRules(
      widgetLibData.getSupportedValidationRules()
    );

    widgetDetails?.events && this.createEvents(widget, widgetDetails?.events);

    if (summary) {
      widget.setState(ASStateTypes.PARTIALLY_LOADED);
      return widget;
    }

    if (widgetDetails?.dataType) {
      widget.setDataType(widgetDetails?.dataType);
    }

    if (widgetDetails?.variable) {
      widget.setVariable(widgetDetails?.variable?.name);
    }

    if (widgetDetails?.icon) {
      widget.setIcon(widgetDetails?.icon);
    }

    if (widgetDetails?.isUserWidget) {
      widget.setIsUserWidget(widgetDetails?.isUserWidget);
    }

    if (widgetDetails?.parent) {
      widget.setParent(widgetDetails?.parent); // Optional based on your structure
    }

    for (const property of widgetDetails?.properties || []) {
      const propertyInstance = widget.addProperty(
        property?.name,
        property?.value,
        property?.isStyleProp,
        property?.styleProp,
        property?.type,
        property?.widget || "",
        property?.valueList || []
      );

      propertyInstance.setId(property?.id);
      propertyInstance.setPropertyParameterMapping(
        property?.propertyParameterMapping || {}
      );
      propertyInstance.setCategory(property?.category);
      propertyInstance.setDescription(property?.description);
    }

    if (widgetDetails?.wrapper) {
      widget.setWrapper(widgetDetails?.wrapper);
    }

    if (widgetDetails?.validationRules) {
      for (const validation of widgetDetails?.validationRules) {
        widget.addValidationRule(
          validation?.type,
          validation?.errorMessage,
          validation?.rule,
          validation?.preCondition
        );
      }
    }

    if (widgetDetails?.dataMapping) {
      widget.setDataMapping(widgetDetails?.dataMapping);
    }

    this.addMissingProperties(widget);

    widget.setState(ASStateTypes.LOADED);

    // No need to process children here, handled in initializeWidgetTreeFromJson

    return widget;
  }

  private static createEvents(widget: ASWidget, events: any) {
    for (const event of events) {
      ASUtils.createMissingInstances(
        event?.eventHandlerType,
        event?.eventHandler
      );
      const eventInstance = widget.setEvent(
        event?.event,
        event?.eventHandlerType,
        event?.eventHandler,
        event?.id
      );

      eventInstance.setId(event?.id);

      if (event?.dataMapping) {
        for (const key in event?.dataMapping) {
          if (event?.dataMapping.hasOwnProperty(key)) {
            const valueObject = event?.dataMapping[key];
            eventInstance.setDataMapping(key, valueObject?.value);
          }
        }
      }
      if (event?.errorMessage) {
        for (const key in event?.errorMessage) {
          if (event?.errorMessage.hasOwnProperty(key)) {
            eventInstance.setErrorMessage(key, event.errorMessage[key]);
          }
        }
      }
    }
  }

  private static addMissingProperties(widget: ASWidget) {
    const allProperties = ASWidgetLibrary.getWidgetPropertiesByType(
      widget.getType()
    );
    const currentProperties = widget.getAllProperties();

    allProperties.forEach((prop) => {
      const propertyIsExist = currentProperties.find((currentProp) => {
        // Basic checks for name and type
        const isSameName = currentProp.getName() === prop.getName();
        const isSameType = currentProp.getType() === prop.getType();
        const isSameStyleProp = prop.getIsStyleProp()
          ? currentProp.getStyleProp() === prop.getStyleProp() // Check style prop only if it's a style prop
          : true; // Ignore style prop comparison if it's not a style prop

        return isSameName && isSameType && isSameStyleProp;
      });

      if (!propertyIsExist) {
        const propertyInstance = widget.addProperty(
          prop?.getName(),
          prop?.getValue(),
          prop?.getIsStyleProp(),
          prop?.getStyleProp(),
          prop?.getType(),
          "",
          prop?.getValueList() || []
        );

        propertyInstance.setCategory(prop?.getCategory());
        propertyInstance.setDescription(prop?.getDescription());
        propertyInstance.setPropertyParameterMapping(
          prop?.getPropertyParameterMapping() || {}
        );
      }
    });
  }
}
