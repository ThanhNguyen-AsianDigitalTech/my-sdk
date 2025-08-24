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
exports.ASAppWorkflow = void 0;
const ASObject_1 = require("./ASObject");
const ASEvent_1 = require("./ASEvent");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ASObjectList_1 = require("./ASObjectList");
class ASAppWorkflow extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.events = new ASObjectList_1.ASObjectList();
        this.screenRefs = [];
        this.setWorkflow = (workflow) => {
            this.workflow = workflow;
        };
        this.getWorkflow = () => {
            return this.workflow;
        };
        this.setEvent = (eventType, handlerType, handler, eventId = "") => {
            const event = new ASEvent_1.ASEvent(eventType, handlerType, handler);
            event.setScreenRefs(this.screenRefs);
            event.setParentRef(this);
            eventId && event.setId(eventId);
            this.events.addItem(event);
            this.getDependencyGraph().addEventReference(this.id, event, "direct");
            return event;
        };
        this.getEvents = () => {
            return Array.from(this.events);
        };
        this.removeEvent = (id) => {
            const event = this.events.getItemById(id);
            event && this.getDependencyGraph().removeEventConnectionNode(event);
            this.events.deleteItemById(id);
        };
        this.save = () => __awaiter(this, void 0, void 0, function* () {
            //need to implement save API
            const payload = this.getPayload();
            const appId = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getId();
            const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
            yield client.callApi("PUT", `/apps/${appId}/workflows/${this.getId()}`, payload);
        });
        this.getPayload = () => {
            const payload = {
                name: this.getName(),
                workflow: this.getWorkflow().getName(),
                events: Array.from(this.events).map((event) => ({
                    id: event.getId(),
                    event: event.getEvent(),
                    eventHandlerType: event.getEventHandlerType(),
                    eventHandler: event.getEventHandlerId(),
                    dataMapping: event.getDataMapping(false),
                    errorMessage: event.getErrorMessage(),
                })),
                environment: "",
            };
            return payload;
        };
        this.addScreenRef = (screen) => {
            this.screenRefs.push(screen);
        };
        this.setScreenRefs = (screens) => {
            this.screenRefs = screens;
            if (this.getEvents()) {
                for (const event of this.getEvents()) {
                    event.setScreenRefs(screens);
                }
            }
        };
    }
}
exports.ASAppWorkflow = ASAppWorkflow;
