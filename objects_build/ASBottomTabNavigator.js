"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASBottomTabNavigator = void 0;
const ASObject_1 = require("./ASObject");
const ASObjectList_1 = require("./ASObjectList");
const ASProperty_1 = require("./ASProperty");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
const ASBottomTabNavigationLibrary_1 = __importDefault(require("./main/ASBottomTabNavigationLibrary"));
class ASBottomTabNavigator extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.properties = new ASObjectList_1.ASObjectList();
        this.tabs = new ASObjectList_1.ASObjectList();
        this.addTabs = (screenName) => {
            this.tabs.addItem(screenName);
        };
        this.getTabs = () => {
            return this.tabs;
        };
        this.getAllProperties = () => {
            return this.properties;
        };
        this.getStyleProperties = (withNullValues = false) => {
            var _a, _b, _c;
            const propertyObject = {};
            for (const property of this.properties) {
                const value = (_a = property.getValue()) === null || _a === void 0 ? void 0 : _a.value;
                if (property.getIsStyleProp() &&
                    property.getStyleProp() !== "null" &&
                    (withNullValues || value !== null)) {
                    if (!propertyObject[property.getStyleProp()]) {
                        propertyObject[property.getStyleProp()] = {};
                    }
                    propertyObject[property.getStyleProp()][property.getName()] =
                        (_b = property.getValue()) === null || _b === void 0 ? void 0 : _b.value;
                }
                else if (property.getIsStyleProp() &&
                    property.getStyleProp() === "null" &&
                    (withNullValues || value !== null)) {
                    propertyObject[property.getName()] = (_c = property.getValue()) === null || _c === void 0 ? void 0 : _c.value;
                }
            }
            return propertyObject;
        };
        this.getProperties = (withNullValues = false) => {
            var _a, _b;
            const propertyObject = {};
            for (const property of this.properties) {
                const value = (_a = property.getValue()) === null || _a === void 0 ? void 0 : _a.value;
                if (!property.getIsStyleProp() && (withNullValues || value !== null)) {
                    propertyObject[property.getName()] = (_b = property.getValue()) === null || _b === void 0 ? void 0 : _b.value;
                }
            }
            return propertyObject;
        };
        this.getTemplate = () => {
            return this.template;
        };
        this.setTemplate = (template) => {
            this.template = template;
        };
        this.switchTemplate = (template) => {
            const navigatorTemplate = ASBottomTabNavigationLibrary_1.default.cloneByName(template);
            this.properties.clear();
            for (const prop of navigatorTemplate.getAllProperties()) {
                const property = new ASProperty_1.ASProperty();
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
    setProperty(name, value) {
        try {
            const findProperty = this.properties.getItemByName(name);
            if (!findProperty) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.PROPERTY_NOT_FOUND.replace("${property}", name));
            }
            else {
                if (findProperty.getType() === "valueList" &&
                    !findProperty.getValueList().includes(value)) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.WDGT_PRP_VLUE_INCRCT);
                }
                const valueObj = {
                    value: value,
                };
                findProperty.setValue(valueObj);
            }
        }
        catch (err) {
            (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SET_PROPERTY_ERR);
        }
    }
}
exports.ASBottomTabNavigator = ASBottomTabNavigator;
