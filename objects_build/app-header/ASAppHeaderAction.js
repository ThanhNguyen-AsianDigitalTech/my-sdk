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
exports.ASAppHeaderAction = void 0;
const ASEvent_1 = require("../ASEvent");
const ASObject_1 = require("../ASObject");
const ASObjectList_1 = require("../ASObjectList");
const uuid_1 = require("uuid");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
class ASAppHeaderAction extends ASObject_1.ASObject {
    constructor() {
        super();
        this.size = 24;
        this.events = new ASObjectList_1.ASObjectList();
        this.setEvent = (eventType, handlerType, handler) => {
            const event = new ASEvent_1.ASEvent(eventType, handlerType, handler);
            this.events.addItem(event);
            return event;
        };
        this.setId((0, uuid_1.v4)());
    }
    setIcon(icon) {
        this.icon = icon;
    }
    getIcon() {
        return this.icon;
    }
    setSize(size) {
        this.size = size;
    }
    getSize() {
        return this.size;
    }
    setColor(color) {
        this.color = color;
    }
    getColor() {
        return this.color;
    }
    setAlignment(alignment) {
        this.alignment = alignment;
    }
    getAlignment() {
        return this.alignment;
    }
    getEvents() {
        return Array.from(this.events);
    }
    uploadIcon(file) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const formData = new FormData();
                formData.set("id", this.id);
                formData.set("file", file);
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("PUT", `/app-bars/${this.parentRef.getId()}/actions`, formData);
                const resItem = data.data.actions.find((action) => action.id === this.getId());
                this.icon = resItem.icon;
            }
            catch (err) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.UPLOAD_ICON_FAILED);
            }
        });
    }
    setParentRef(ref) {
        this.parentRef = ref;
    }
    save() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const formData = new FormData();
                formData.set("id", this.id);
                formData.set("color", this.color);
                formData.set("size", String(this.size));
                formData.set("alignment", this.alignment);
                formData.set("events", JSON.stringify(Array.from(this.getEvents()).map((event) => ({
                    id: event.getId(),
                    event: event.getEvent(),
                    eventHandlerType: event.getEventHandlerType(),
                    eventHandler: event.getEventHandlerId(),
                    dataMapping: event.getDataMapping(false),
                    errorMessage: event.getErrorMessage(),
                }))));
                if (this.icon) {
                    formData.set("icon", this.icon);
                }
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                yield client.callApi("PUT", `/app-bars/${this.parentRef.getId()}/actions`, formData);
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SAVE_ERR);
            }
        });
    }
}
exports.ASAppHeaderAction = ASAppHeaderAction;
