"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASAppHeaderManager = void 0;
const ASAppHeader_1 = require("../app-header/ASAppHeader");
const ASAppHeaderAction_1 = require("../app-header/ASAppHeaderAction");
const ASObjectList_1 = require("../ASObjectList");
const ASProperty_1 = require("../ASProperty");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const uuid_1 = require("uuid");
class ASAppHeaderManager extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.includeAppHeader = false;
    }
    setIncludeAppHeader(includeAppHeader) {
        this.includeAppHeader = includeAppHeader;
    }
    getIncludeAppHeader() {
        return this.includeAppHeader;
    }
    clone(template) {
        const appHeaderTemplate = this.getItems().find((header) => header.getTemplate() === template);
        if (!appHeaderTemplate) {
            throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_APP_HEADER_TEMPLATE);
        }
        else {
            //cloning base data
            const appHeaderInstance = new ASAppHeader_1.ASAppHeader();
            appHeaderInstance.setId((0, uuid_1.v4)());
            appHeaderInstance.setIsEnabled(true);
            appHeaderInstance.setTemplate(appHeaderTemplate.getTemplate());
            appHeaderInstance.setIsDefault(appHeaderTemplate.getIsDefault());
            //cloning app header styles
            for (const prop of appHeaderTemplate.getProperties()) {
                const property = new ASProperty_1.ASProperty();
                property.setName(prop.getName());
                property.setValue(prop.getValue());
                property.setValueList(prop.getValueList());
                property.setIsStyleProp(prop.getIsStyleProp());
                property.setType(prop.getType());
                property.setStyleProp(prop.getStyleProp());
                appHeaderInstance.getProperties().addItem(property);
            }
            //cloning back button info
            const templateBackButton = appHeaderTemplate.getBackButton();
            appHeaderInstance.getBackButton().setIcon(templateBackButton.getIcon());
            appHeaderInstance.getBackButton().setColor(templateBackButton.getColor());
            appHeaderInstance
                .getBackButton()
                .setIsEnabled(templateBackButton.getIsEnabled());
            appHeaderInstance.getBackButton().setSize(templateBackButton.getSize());
            appHeaderInstance.getBackButton().setIsLargerBackButton(templateBackButton.getIsLargerBackButton());
            //cloning header title info
            const templateTitle = appHeaderTemplate.getHeaderTitle();
            appHeaderInstance.setHeaderTitle(templateTitle.getTitle(), templateTitle.getAlignment());
            //cloning header title properties
            for (const prop of templateTitle.getProperties()) {
                const property = new ASProperty_1.ASProperty();
                property.setName(prop.getName());
                property.setValue(prop.getValue());
                property.setValueList(prop.getValueList());
                property.setIsStyleProp(prop.getIsStyleProp());
                property.setType(prop.getType());
                property.setStyleProp(prop.getStyleProp());
                appHeaderInstance.getHeaderTitle().getProperties().addItem(property);
            }
            //cloning actions
            for (const action of appHeaderTemplate.getActions()) {
                const actionInstance = new ASAppHeaderAction_1.ASAppHeaderAction();
                actionInstance.setAlignment(action.getAlignment());
                actionInstance.setColor(action.getColor());
                actionInstance.setIcon(action.getIcon());
                actionInstance.setSize(action.getSize());
                actionInstance.setParentRef(appHeaderInstance);
                for (const event of action.getEvents()) {
                    const eventInstance = actionInstance.setEvent(event.getEvent(), event.getEventHandlerType(), event.getEventHandlerName());
                    if (event === null || event === void 0 ? void 0 : event.getDataMapping()) {
                        for (const key in event === null || event === void 0 ? void 0 : event.getDataMapping) {
                            if (event === null || event === void 0 ? void 0 : event.getDataMapping.hasOwnProperty(key)) {
                                const valueObject = event === null || event === void 0 ? void 0 : event.getDataMapping()[key];
                                eventInstance.setDataMapping(key, valueObject === null || valueObject === void 0 ? void 0 : valueObject.value);
                            }
                        }
                    }
                }
                appHeaderInstance.getActions().addItem(actionInstance);
            }
            return appHeaderInstance;
        }
    }
}
exports.ASAppHeaderManager = ASAppHeaderManager;
