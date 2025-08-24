"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASNotification = void 0;
const ASEvent_1 = require("./ASEvent");
const ASObject_1 = require("./ASObject");
class ASNotification extends ASObject_1.ASObject {
    constructor(name, type, message) {
        super();
        this.events = [];
        this.setType = (type) => {
            this.type = type;
        };
        this.getType = () => {
            return this.type;
        };
        this.setMessage = (message) => {
            this.message = message;
        };
        this.getMessage = () => {
            return this.message;
        };
        this.setWidget = (widget) => {
            this.widget = widget;
        };
        this.getWidget = () => {
            return this.widget;
        };
        this.setEvent = (eventType, handlerType, handler) => {
            const event = new ASEvent_1.ASEvent(eventType, handlerType, handler);
            this.events.push(event);
            return event;
        };
        this.getEvents = () => {
            return this.events;
        };
        this.setName(name);
        this.setType(type);
        this.setMessage(message);
    }
}
exports.ASNotification = ASNotification;
