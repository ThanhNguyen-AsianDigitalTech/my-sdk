"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASWidgetFactory = void 0;
const ASWidget_1 = require("./ASWidget");
const ASUtils_1 = require("./main/ASUtils");
const ASWidgetLibrary_1 = __importDefault(require("./main/ASWidgetLibrary"));
const enums_1 = require("./main/enums");
class ASWidgetFactory {
    static createFromJson(json, screenRef, summary = false) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            const widgetDetails = json;
            const widget = new ASWidget_1.ASWidget(widgetDetails.type);
            widget.setId(widgetDetails.id);
            widget.setName(widgetDetails.name);
            widget.setDescription(widgetDetails.description || "");
            widget.setLastUpdatedTime(widgetDetails.lastUpdatedTime || "");
            widget.setLastSavedTime(widgetDetails.lastSavedTime || "");
            widget.setOrder(widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.order);
            widget.setScreenRef(screenRef);
            widget.setDependencyGraph(screenRef.getDependencyGraph());
            widget.setCategory(widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.category);
            const srcMetadata = widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.metadata;
            if (srcMetadata) {
                Object.entries(srcMetadata).forEach(([key, value]) => {
                    const stringValue = value;
                    widget.setMetadata(key, stringValue);
                });
            }
            //when initializing widget, we are setting supported validation rules from widget library
            const widgetLibData = ASWidgetLibrary_1.default.getWidgetByType(widgetDetails.type);
            widget.setSupportedValidationRules(widgetLibData.getSupportedValidationRules());
            (widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.events) && this.createEvents(widget, widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.events);
            if (summary) {
                widget.setState(enums_1.ASStateTypes.PARTIALLY_LOADED);
                return widget;
            }
            if (widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.dataType) {
                widget.setDataType(widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.dataType);
            }
            if (widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.variable) {
                widget.setVariable((_a = widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.variable) === null || _a === void 0 ? void 0 : _a.name);
            }
            if (widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.icon) {
                widget.setIcon(widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.icon);
            }
            if (widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.isUserWidget) {
                widget.setIsUserWidget(widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.isUserWidget);
            }
            if (widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.parent) {
                widget.setParent(widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.parent); // Optional based on your structure
            }
            for (const property of (widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.properties) || []) {
                const propertyInstance = widget.addProperty(property === null || property === void 0 ? void 0 : property.name, property === null || property === void 0 ? void 0 : property.value, property === null || property === void 0 ? void 0 : property.isStyleProp, property === null || property === void 0 ? void 0 : property.styleProp, property === null || property === void 0 ? void 0 : property.type, (property === null || property === void 0 ? void 0 : property.widget) || "", (property === null || property === void 0 ? void 0 : property.valueList) || []);
                propertyInstance.setId(property === null || property === void 0 ? void 0 : property.id);
                propertyInstance.setPropertyParameterMapping((property === null || property === void 0 ? void 0 : property.propertyParameterMapping) || {});
                propertyInstance.setCategory(property === null || property === void 0 ? void 0 : property.category);
                propertyInstance.setDescription(property === null || property === void 0 ? void 0 : property.description);
            }
            if (widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.wrapper) {
                widget.setWrapper(widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.wrapper);
            }
            if (widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.validationRules) {
                for (const validation of widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.validationRules) {
                    widget.addValidationRule(validation === null || validation === void 0 ? void 0 : validation.type, validation === null || validation === void 0 ? void 0 : validation.errorMessage, validation === null || validation === void 0 ? void 0 : validation.rule, validation === null || validation === void 0 ? void 0 : validation.preCondition);
                }
            }
            if (widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.dataMapping) {
                widget.setDataMapping(widgetDetails === null || widgetDetails === void 0 ? void 0 : widgetDetails.dataMapping);
            }
            this.addMissingProperties(widget);
            widget.setState(enums_1.ASStateTypes.LOADED);
            // No need to process children here, handled in initializeWidgetTreeFromJson
            return widget;
        });
    }
    static createEvents(widget, events) {
        for (const event of events) {
            ASUtils_1.ASUtils.createMissingInstances(event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler);
            const eventInstance = widget.setEvent(event === null || event === void 0 ? void 0 : event.event, event === null || event === void 0 ? void 0 : event.eventHandlerType, event === null || event === void 0 ? void 0 : event.eventHandler, event === null || event === void 0 ? void 0 : event.id);
            eventInstance.setId(event === null || event === void 0 ? void 0 : event.id);
            if (event === null || event === void 0 ? void 0 : event.dataMapping) {
                for (const key in event === null || event === void 0 ? void 0 : event.dataMapping) {
                    if (event === null || event === void 0 ? void 0 : event.dataMapping.hasOwnProperty(key)) {
                        const valueObject = event === null || event === void 0 ? void 0 : event.dataMapping[key];
                        eventInstance.setDataMapping(key, valueObject === null || valueObject === void 0 ? void 0 : valueObject.value);
                    }
                }
            }
            if (event === null || event === void 0 ? void 0 : event.errorMessage) {
                for (const key in event === null || event === void 0 ? void 0 : event.errorMessage) {
                    if (event === null || event === void 0 ? void 0 : event.errorMessage.hasOwnProperty(key)) {
                        eventInstance.setErrorMessage(key, event.errorMessage[key]);
                    }
                }
            }
        }
    }
    static addMissingProperties(widget) {
        const allProperties = ASWidgetLibrary_1.default.getWidgetPropertiesByType(widget.getType());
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
                const propertyInstance = widget.addProperty(prop === null || prop === void 0 ? void 0 : prop.getName(), prop === null || prop === void 0 ? void 0 : prop.getValue(), prop === null || prop === void 0 ? void 0 : prop.getIsStyleProp(), prop === null || prop === void 0 ? void 0 : prop.getStyleProp(), prop === null || prop === void 0 ? void 0 : prop.getType(), "", (prop === null || prop === void 0 ? void 0 : prop.getValueList()) || []);
                propertyInstance.setCategory(prop === null || prop === void 0 ? void 0 : prop.getCategory());
                propertyInstance.setDescription(prop === null || prop === void 0 ? void 0 : prop.getDescription());
                propertyInstance.setPropertyParameterMapping((prop === null || prop === void 0 ? void 0 : prop.getPropertyParameterMapping()) || {});
            }
        });
    }
}
exports.ASWidgetFactory = ASWidgetFactory;
