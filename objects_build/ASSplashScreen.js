"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASSplashScreen = void 0;
const ASEvent_1 = require("./ASEvent");
const ASObject_1 = require("./ASObject");
class ASSplashScreen extends ASObject_1.ASObject {
    constructor(splashScreen) {
        super();
        this.getTimeOut = () => {
            return this.timeOut;
        };
        this.setTimeOut = (timeout) => {
            this.timeOut = timeout;
        };
        this.getBackgroundColor = () => {
            return this.backgroundColor;
        };
        this.setBackgroundColor = (backgroundColor) => {
            this.backgroundColor = backgroundColor;
        };
        this.getAppIconWidth = () => {
            return this.appIconWidth;
        };
        this.setAppIconWidth = (iconWidth) => {
            this.appIconWidth = iconWidth;
        };
        this.getAppIconHeight = () => {
            return this.appIconHeight;
        };
        this.setAppIconHeight = (iconHeight) => {
            this.appIconHeight = iconHeight;
        };
        this.getAppNameTextSize = () => {
            return this.appNameTextSize;
        };
        this.setAppNameTextSize = (size) => {
            this.appNameTextSize = size;
        };
        this.getAppNameTextColor = () => {
            return this.appNameTextColor;
        };
        this.setAppNameTextColor = (color) => {
            this.appNameTextColor = color;
        };
        this.getAppName = () => {
            return this.appName;
        };
        this.setAppName = (appName) => {
            this.appName = appName;
        };
        this.getEventOnAppLoad = () => {
            return this.eventOnAppLoad;
        };
        this.setEventOnAppLoad = (eventHandlerType, eventHandler) => {
            const event = new ASEvent_1.ASEvent("onLoad", eventHandlerType, eventHandler);
            this.eventOnAppLoad = event;
        };
        if (splashScreen) {
            this.timeOut = splashScreen === null || splashScreen === void 0 ? void 0 : splashScreen.timeOut;
            this.backgroundColor = splashScreen === null || splashScreen === void 0 ? void 0 : splashScreen.backgroundColor;
            this.appIconHeight = splashScreen === null || splashScreen === void 0 ? void 0 : splashScreen.appIconHeight;
            this.appIconWidth = splashScreen === null || splashScreen === void 0 ? void 0 : splashScreen.appIconWidth;
            this.appNameTextSize = splashScreen === null || splashScreen === void 0 ? void 0 : splashScreen.appNameTextSize;
            this.appNameTextColor = splashScreen === null || splashScreen === void 0 ? void 0 : splashScreen.appNameTextColor;
            this.appName = splashScreen === null || splashScreen === void 0 ? void 0 : splashScreen.appName;
        }
    }
}
exports.ASSplashScreen = ASSplashScreen;
