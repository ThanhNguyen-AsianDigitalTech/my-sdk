"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASTestStep = void 0;
const ASObject_1 = require("../ASObject");
const uuid_1 = require("uuid");
class ASTestStep extends ASObject_1.ASObject {
    constructor() {
        super();
        this.setScreenshot = (screenshot) => {
            this.screenshot = screenshot;
        };
        this.getScreenshot = () => {
            return this.screenshot;
        };
        this.setOptional = (optional) => {
            this.optional = optional;
        };
        this.getOptional = () => {
            return this.optional;
        };
        this.setDismissKeyboard = (dismissKeyboard) => {
            this.dismissKeyboard = dismissKeyboard;
        };
        this.getDismissKeyboard = () => {
            return this.dismissKeyboard;
        };
        this.setRetry = (retry) => {
            this.retry = retry;
        };
        this.getRetry = () => {
            return this.retry;
        };
        this.setTimeout = (timeout) => {
            this.timeout = timeout;
        };
        this.getTimeout = () => {
            return this.timeout;
        };
        this.setDelay = (delay) => {
            this.delay = delay;
        };
        this.getDelay = () => {
            return this.delay;
        };
        this.setWaitForElement = (waitForElement) => {
            this.waitForElement = waitForElement;
        };
        this.getWaitForElement = () => {
            return this.waitForElement;
        };
        this.setElement = (element) => {
            this.element = element;
        };
        this.setType = (type) => {
            this.type = type;
        };
        this.setAction = (action) => {
            this.action = action;
        };
        this.getAction = () => this.action;
        this.setValue = (value) => {
            this.value = value;
        };
        this.setEnvVar = (envVar) => {
            this.envVar = envVar;
        };
        this.setWidgetId = (widgetId) => {
            this.widgetId = widgetId;
        };
        this.getElement = () => this.element;
        this.getType = () => this.type;
        this.getValue = () => this.value;
        this.getEnvVar = () => this.envVar;
        this.getWidgetId = () => this.widgetId;
        this.setId((0, uuid_1.v4)());
    }
}
exports.ASTestStep = ASTestStep;
