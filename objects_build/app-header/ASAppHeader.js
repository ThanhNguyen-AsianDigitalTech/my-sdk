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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASAppHeader = void 0;
const ASObject_1 = require("../ASObject");
const ASObjectList_1 = require("../ASObjectList");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const ASAppHeaderAction_1 = require("./ASAppHeaderAction");
const ASAppHeaderBackButton_1 = require("./ASAppHeaderBackButton");
const ASAppHeaderTitle_1 = require("./ASAppHeaderTitle");
class ASAppHeader extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.isEnabled = true;
        this.properties = new ASObjectList_1.ASObjectList();
        this.backButton = new ASAppHeaderBackButton_1.ASAppHeaderBackButton(this);
        this.actions = new ASObjectList_1.ASObjectList();
        this.title = new ASAppHeaderTitle_1.ASAppHeaderTitle();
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
    }
    setIsEnabled(enabled) {
        this.isEnabled = enabled;
    }
    getIsEnabled() {
        return this.isEnabled;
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
            (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.APPHEADER_SET_PROPERTY_ERR);
        }
    }
    getProperties() {
        return this.properties;
    }
    getBackButton() {
        return this.backButton;
    }
    getActions() {
        return this.actions;
    }
    addAction(alignment, icon, size = 24, color = "#000000") {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const actionItem = new ASAppHeaderAction_1.ASAppHeaderAction();
                actionItem.setParentRef(this);
                actionItem.setAlignment(alignment);
                actionItem.setSize(size);
                actionItem.setColor(color);
                const formData = new FormData();
                formData.set("id", actionItem.getId());
                formData.set("color", actionItem.getColor());
                formData.set("size", String(actionItem.getSize()));
                formData.set("alignment", actionItem.getAlignment());
                if (typeof icon === "string") {
                    formData.set("icon", icon);
                }
                if (icon instanceof File) {
                    formData.set("file", icon);
                }
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("PUT", `/app-bars/${this.getId()}/actions`, formData);
                const resItem = data.data.actions.find((action) => action.id === actionItem.getId());
                actionItem.setIcon(resItem.icon);
                this.actions.addItem(actionItem);
                return actionItem;
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.ADD_ACTION_ERR);
            }
            // action.setParentRef(this)
            // this.actions.addItem(action);
            // return action;
        });
    }
    removeAction(id) {
        this.actions.deleteItemById(id);
    }
    getTemplate() {
        return this.template;
    }
    setTemplate(template) {
        this.template = template;
    }
    getHeaderTitle() {
        return this.title;
    }
    setHeaderTitle(title, alignment = "LEFT") {
        this.title.setTitle(title);
        this.title.setAlignment(alignment);
    }
    setIsDefault(isDefault) {
        this.isDefault = isDefault;
    }
    getIsDefault() {
        return this.isDefault;
    }
    save() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const payload = this.getPayload();
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                yield client.callApi("PATCH", `/app-bars/${this.id}/`, payload);
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SAVE_ERR);
            }
        });
    }
    getPayload() {
        const payload = {
            id: this.getId(),
            properties: Array.from(this.getProperties()),
            backButton: {
                isEnabled: this.getBackButton().getIsEnabled(),
                icon: this.getBackButton().getIcon(),
                color: this.getBackButton().getColor(),
                size: this.getBackButton().getSize(),
                isLargerBackButton: this.getBackButton().getIsLargerBackButton(),
            },
            actions: Array.from(this.getActions()).map((action) => ({
                id: action.getId(),
                icon: action.getIcon(),
                size: action.getSize(),
                color: action.getColor(),
                alignment: action.getAlignment(),
                events: Array.from(action.getEvents()).map((event) => ({
                    id: event.getId(),
                    event: event.getEvent(),
                    eventHandlerType: event.getEventHandlerType(),
                    eventHandler: event.getEventHandlerId(),
                    dataMapping: event.getDataMapping(false),
                    errorMessage: event.getErrorMessage(),
                })),
            })),
            template: this.getTemplate(),
            headerTitle: {
                title: this.getHeaderTitle().getTitle(),
                alignment: this.getHeaderTitle().getAlignment(),
                properties: Array.from(this.getHeaderTitle().getProperties()),
            },
            isDefault: this.getIsDefault(),
        };
        return payload;
    }
}
exports.ASAppHeader = ASAppHeader;
