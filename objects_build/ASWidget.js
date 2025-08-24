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
exports.ASWidget = void 0;
const ASDesignReference_1 = require("./ASDesignReference");
const ASEvent_1 = require("./ASEvent");
const ASObject_1 = require("./ASObject");
const ASProperty_1 = require("./ASProperty");
const ASValidationRule_1 = require("./ASValidationRule");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const constants_1 = require("./assets/constants");
const ASUserJourney_1 = require("./ASUserJourney");
const enums_1 = require("./main/enums");
const ASUtils_1 = require("./main/ASUtils");
const ASWidgetLibrary_1 = __importDefault(require("./main/ASWidgetLibrary"));
const ASObjectList_1 = require("./ASObjectList");
const ASTestCase_1 = require("./test-suite/ASTestCase");
class ASWidget extends ASObject_1.ASObject {
    constructor(type) {
        super();
        this.designReferences = [];
        this.events = new ASObjectList_1.ASObjectList();
        this.isUserWidget = false;
        this.properties = [];
        this.validationRules = [];
        this.widgets = [];
        this.dataMapping = {};
        this.order = 0;
        this.supportedValidationRules = [];
        this.metadata = {};
        this.setParent = (parent) => {
            this.parent = parent;
        };
        this.getParent = () => {
            return this.parent;
        };
        this.setHasParentForm = (hasParentForm) => {
            this.hasParentForm = hasParentForm;
        };
        this.getHasParentForm = () => {
            return this.hasParentForm;
        };
        this.setOrder = (order) => {
            this.order = order;
        };
        this.getOrder = () => {
            return this.order;
        };
        this.getDataType = () => {
            return this.dataType;
        };
        this.getDataMapping = () => {
            return this.dataMapping;
        };
        this.setDataMapping = (map) => {
            this.dataMapping = map;
        };
        this.setDataType = (dataType) => {
            this.dataType = dataType;
        };
        this.getType = () => {
            return this.type;
        };
        this.setType = (type) => {
            this.type = type;
        };
        this.getWidgets = () => {
            return this.widgets;
        };
        this.setWidgets = (widgets) => {
            this.widgets = widgets;
        };
        this.setCategory = (category) => {
            this.category = category;
        };
        this.getCategory = () => {
            return this.category;
        };
        this.setIsUserWidget = (isUserWidget) => {
            this.isUserWidget = isUserWidget;
        };
        this.getIsUserWidget = () => {
            return this.isUserWidget;
        };
        this.setScreenRef = (screen) => {
            this.screenRef = screen;
        };
        this.getScreenRef = () => {
            return this.screenRef;
        };
        this.getVariable = () => {
            return this.variable;
        };
        this.setVariable = (name) => {
            try {
                const variable = AppStudioSDK_1.AppStudioSDK.getAppManager()
                    .getCurrentApp()
                    .getVariableList()
                    .getItemByName(name);
                if (!this.dataType)
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.DATA_TYPE_NT_EXIST.replace("${widget}", this.getName()).replace("${variable}", `{${name}}`));
                if (!variable)
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.VAR_NOT_FOUND.replace("${variable}", `{${name}}`));
                if (this.dataType !== variable.getDataType())
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.DATA_TYPE_NT_MATCH.replace("${widget}", this.getName()).replace("${variable}", `{${name}}`));
                this.variable = variable;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SET_VAR_ERR);
            }
        };
        this.checkPropertyValueExist = (value) => {
            if (value !== "" &&
                value !== null &&
                value !== "null" &&
                value !== undefined &&
                value !== undefined) {
                return true;
            }
            return false;
        };
        this.checkAccessibilityExist = (widgetProperties) => {
            if (widgetProperties.some((prop) => prop.getName() === "accessibilityLabel" &&
                !this.checkPropertyValueExist(prop.getValue().value))) {
                return true;
            }
            return false;
        };
        this.handleWrapper = (wrapper) => __awaiter(this, void 0, void 0, function* () {
            const cloneWrapper = yield ASWidgetLibrary_1.default.cloneBaseWidget(wrapper);
            const wrapperName = this.generateUniqueWidgetName(wrapper);
            cloneWrapper.setName(wrapperName);
            cloneWrapper.setScreenRef(this.screenRef);
            return cloneWrapper;
        });
        this.addWidget = (type, label, name) => __awaiter(this, void 0, void 0, function* () {
            try {
                if (this.type === enums_1.ASWidgetTypes.AS_TAB &&
                    type !== enums_1.ASWidgetTypes.AS_TAB_VIEW) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.AS_TAB_ERR);
                }
                if (constants_1.NON_COMPOSITE_WIDGETS.includes(this.type)) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.WIDGET_CANNOT_HAVE_CHILD.replace("${widget}", this.type));
                }
                const cloneWidget = yield ASWidgetLibrary_1.default.cloneBaseWidget(type);
                const widgetName = this.generateUniqueWidgetName(type);
                //set screen reference to widget to validation purposes.
                cloneWidget.setScreenRef(this.screenRef);
                cloneWidget.setDependencyGraph(this.getDependencyGraph());
                if (type === enums_1.ASWidgetTypes.AS_FLOATING_ACTION_BUTTON)
                    this.screenRef.getWidgetList().addItem(cloneWidget);
                //set default data type as string for Form category
                if (cloneWidget.getCategory() === "Form" &&
                    cloneWidget.getType() !== enums_1.ASWidgetTypes.AS_FORM) {
                    cloneWidget.setDataType(enums_1.ASDataTypeEnum.STRING);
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
                }
                else {
                    const wrapper = cloneWidget.getWrapper();
                    if (wrapper === enums_1.ASWidgetTypes.AS_FORM) {
                        const isFormExist = this.screenRef
                            .getWidgetList()
                            .isFormWidgetExist();
                        if (isFormExist) {
                            this.widgets.push(cloneWidget);
                        }
                        else {
                            this.widgets.push(cloneWidget);
                            const cloneWrapper = yield this.handleWrapper(wrapper);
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
                            }
                            else {
                                cloneWrapper.addItem(cloneWidget);
                                this.widgets = [cloneWrapper];
                            }
                        }
                    }
                    else {
                        const cloneWrapper = yield this.handleWrapper(wrapper);
                        cloneWrapper.widgets.push(cloneWidget);
                        this.widgets.push(cloneWrapper);
                    }
                }
                return cloneWidget;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.ADD_WIDGET_ERR);
            }
        });
        this.getValidations = () => {
            return this.validationRules;
        };
        this.addValidationRule = (type, errorMessage, rule = "", preCondition = "") => {
            var _a;
            try {
                if (!this.supportedValidationRules.includes(type)) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_VALIDATION_RULE.replace("${validationRule}", type).replace("${widget}", this.getType()));
                }
                const validation = new ASValidationRule_1.ASValidationRule();
                validation.setType(type);
                if (errorMessage) {
                    validation.setErrorMessage(errorMessage);
                }
                else if (type !== "regex") {
                    const labelProperty = this.properties.find((property) => property.getName() === "label");
                    const labelValue = (_a = labelProperty === null || labelProperty === void 0 ? void 0 : labelProperty.getValue()) === null || _a === void 0 ? void 0 : _a.value;
                    let validationMessage = "";
                    switch (type) {
                        case "required":
                            validationMessage = labelValue + " " + constants_1.VALIDATION_MSGS.REQUIRED;
                            break;
                        case "min":
                            validationMessage = constants_1.VALIDATION_MSGS.MIN + " " + rule;
                            break;
                        case "max":
                            validationMessage = constants_1.VALIDATION_MSGS.MAX + " " + rule;
                            break;
                        case "email":
                            validationMessage = constants_1.VALIDATION_MSGS.EMAIL;
                            break;
                        default:
                            validationMessage = constants_1.VALIDATION_MSGS.REQUIRED;
                    }
                    validation.setErrorMessage(validationMessage);
                }
                validation.setRule(rule);
                validation.setPreCondition(preCondition);
                this.validationRules.push(validation);
                return validation;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.ADD_VALIDATION_RULE);
            }
        };
        this.removeValidationRule = (type) => {
            this.validationRules = this.validationRules.filter((validation) => validation.getType() !== type);
            return this.validationRules;
        };
        this.setDesignReference = (reference) => {
            const designRef = new ASDesignReference_1.ASDesignReference();
            designRef.setReference(reference);
            this.designReferences.push(designRef);
        };
        this.getDesignReference = () => {
            return this.designReferences;
        };
        this.setEvent = (eventType, handlerType, handler, eventId = "") => {
            try {
                const event = new ASEvent_1.ASEvent(eventType, handlerType, handler);
                event.addScreenRef(this.screenRef);
                event.setParentRef(this);
                eventId && event.setId(eventId);
                this.events.addItem(event);
                this.screenRef
                    .getDependencyGraph()
                    .addEventReference(this.screenRef.getId(), event, "direct");
                return event;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SET_EVENT_ERR);
            }
        };
        this.getEvents = () => {
            return Array.from(this.events);
        };
        this.getIcon = () => {
            return this.icon;
        };
        this.setIcon = (icon) => {
            this.icon = icon;
        };
        /**
         * Retrieves the style properties of the widget.
         * @returns {ASConfigObject} The style properties object.
         */
        this.getStyleProperties = (withNullValues = false) => {
            var _a, _b, _c;
            const propertyObject = {};
            // Get the theme manager and the current theme
            // const themeManager = AppStudioSDK.getThemeManager();
            // const currentTheme = themeManager.getTheme();
            // const typographySettings = currentTheme.getTypography();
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
        this.getAllProperties = () => {
            return this.properties;
        };
        this.getPropertyById = (id) => {
            return this.properties.find((p) => p.getId() === id);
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
            if (this.name) {
                propertyObject["name"] = this.name;
            }
            return propertyObject;
        };
        this.getPropertyByName = (name) => {
            var _a, _b;
            const propertyObject = {};
            for (const property of this.properties) {
                if (property.getName() === name) {
                    if (property.getIsStyleProp()) {
                        if (!propertyObject[property.getStyleProp()]) {
                            propertyObject[property.getStyleProp()] = {};
                        }
                        propertyObject[property.getStyleProp()][property.getName()] =
                            (_a = property.getValue()) === null || _a === void 0 ? void 0 : _a.value;
                    }
                    else {
                        propertyObject[property.getName()] = (_b = property.getValue()) === null || _b === void 0 ? void 0 : _b.value;
                    }
                }
            }
            return propertyObject;
        };
        this.setWrapper = (wrapper) => {
            this.wrapper = wrapper;
        };
        this.getWrapper = () => {
            return this.wrapper;
        };
        this.addProperty = (name, value, isStyleProp, styleProp, type, widget, valueList) => {
            const property = new ASProperty_1.ASProperty();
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
        this.setProperty = (name, value, styleProp = "style") => {
            var _a;
            try {
                const findProperty = this.properties.findIndex((property) => property.getName() === name &&
                    (!property.getIsStyleProp() ||
                        property.getStyleProp() === styleProp ||
                        property.getStyleProp() === "null"));
                if (findProperty !== -1) {
                    const property = this.properties[findProperty];
                    if (property.getType() === "valueList" &&
                        !property.getValueList().includes(value)) {
                        throw new Error(ErrorConstants_1.ERROR_MESSAGES.WDGT_PRP_VLUE_INCRCT);
                    }
                    if (typeof value === "string" &&
                        !value.startsWith("${") &&
                        !value.endsWith("}")) {
                        if (property.getType() === "string" && typeof value !== "string") {
                            throw new Error(ErrorConstants_1.ERROR_MESSAGES.WDGT_PRP_VLUE_STR_ERR.replace("${property}", property.getName()));
                        }
                        if (property.getType() === "boolean" && typeof value !== "boolean") {
                            throw new Error(ErrorConstants_1.ERROR_MESSAGES.WDGT_PRP_VLUE_BOOL_ERR.replace("${property}", property.getName()));
                        }
                        if (property.getType() === "number" && typeof value !== "number") {
                            throw new Error(ErrorConstants_1.ERROR_MESSAGES.WDGT_PRP_VLUE_NUM_ERR.replace("${property}", property.getName()));
                        }
                    }
                    const valueObj = {
                        value: value,
                    };
                    this.properties[findProperty].setValue(valueObj);
                    //set default accessibility label
                    if (name === "label") {
                        if (this.checkAccessibilityExist(this.properties)) {
                            this.setProperty("accessibilityLabel", ASUtils_1.ASUtils.sanitizeString(value));
                        }
                    }
                    //set default placeholders
                    const isPlaceholderAvailable = this.properties.find((property) => property.getName() === "placeholder");
                    const isUserDefinedValue = (_a = isPlaceholderAvailable === null || isPlaceholderAvailable === void 0 ? void 0 : isPlaceholderAvailable.getValue()) === null || _a === void 0 ? void 0 : _a.value;
                    if (name === "label" && isPlaceholderAvailable && !isUserDefinedValue) {
                        switch (this.type) {
                            case constants_1.WIDGET_TYPES.AS_TEXT_FIELD:
                            case constants_1.WIDGET_TYPES.AS_PASSWORD_FIELD:
                                this.setProperty("placeholder", `${constants_1.PLACEHOLDER_TXT.TEXTFIELD} ${value}`);
                                break;
                            case constants_1.WIDGET_TYPES.AS_DROPDOWN:
                                this.setProperty("placeholder", `${constants_1.PLACEHOLDER_TXT.DROPDOWN} ${value}`);
                                break;
                        }
                    }
                }
                else {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.WDGT_PRP_NT_FND +
                        `property -> ${name} | widget -> ${this.type}`);
                }
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.WDGT_SET_PRP_ERR);
            }
        };
        this.replaceAllProperties = (properties) => {
            this.properties = properties;
        };
        this.addItem = (widget) => {
            this.widgets.push(widget);
        };
        /**
      //  * Generates a unique name for a widget.
      //  * @param widgetType - The type of the widget.
      //  * @returns A unique name for the widget.
      //  */
        this.generateUniqueWidgetName = (widgetType) => {
            const randomNumber = Math.floor(100000 + Math.random() * 900000); // Generates a 6-digit random number
            return `${widgetType}-${randomNumber}`;
        };
        this.removeEvent = (id) => {
            const event = this.events.getItemById(id);
            event && this.getDependencyGraph().removeEventConnectionNode(event);
            this.events.deleteItemById(id);
        };
        this.setSupportedValidationRules = (supportedRules) => {
            this.supportedValidationRules = supportedRules;
        };
        this.getSupportedValidationRules = () => {
            return this.supportedValidationRules;
        };
        //use screenRef to put test case into test suite in screen
        this.generateTestCaseDefinition = () => {
            const testCases = ASTestCase_1.ASTestCase.createTestCasesForWidget(this);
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
        this.type = type;
        this.setName(this.generateUniqueWidgetName(type));
    }
    getMetadata() {
        return this.metadata;
    }
    setMetadata(attribute, value) {
        this.metadata[attribute] = value;
    }
    getAllColorsInPropertyValue(value) {
        const regex = /colors\.(\w+)/g;
        const matches = [...value.matchAll(regex)];
        return matches.map((match) => match[1]);
    }
    addUserJourney(userJourneyName, eventType = "onPress") {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function* () {
            const invokedBy = {
                type: "WIDGET",
                name: this.getName(),
                id: this.getId(),
            };
            const currentAsApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
            const returASApp = yield currentAsApp.addUserJourney(userJourneyName, invokedBy);
            const currentUserJourney = currentAsApp
                .getUserJourneys()
                .getItemByName(userJourneyName); // currentAsApp.getUserJourneyByName(userJourneyName)
            const userJourneyEntryPointType = ((_a = currentUserJourney === null || currentUserJourney === void 0 ? void 0 : currentUserJourney.entryPoint) === null || _a === void 0 ? void 0 : _a.type) ||
                ASUserJourney_1.ASUserJourneyNodeType.SCREEN;
            const userJourneyEntryPointName = ((_b = currentUserJourney === null || currentUserJourney === void 0 ? void 0 : currentUserJourney.entryPoint) === null || _b === void 0 ? void 0 : _b.name) || "";
            ASUtils_1.ASUtils.createMissingInstances(userJourneyEntryPointType, userJourneyEntryPointName);
            const currentEvent = this.setEvent(eventType, userJourneyEntryPointType, userJourneyEntryPointName);
            // TODO: Remove hardcode isReactJS()
            const clientEnvironment = ASUtils_1.ASUtils.getClientEnvironment();
            if (clientEnvironment === enums_1.ASClientEnvironmentEnum.REACT_JS) {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                yield client.callApi("PATCH", `widgets/${this.getId()}`, {
                    events: [
                        ...Array.from(this.events).map((_event) => {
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
        });
    }
}
exports.ASWidget = ASWidget;
