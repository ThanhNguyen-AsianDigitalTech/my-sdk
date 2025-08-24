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
exports.ASAppConfig = void 0;
const _1 = require(".");
const ASObject_1 = require("./ASObject");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
class ASAppConfig extends ASObject_1.ASObject {
    constructor(applicationConfiguration) {
        super();
        this.fonts = {};
        this.plugins = [];
        this.languages = [];
        this.getProjectName = () => {
            return this.projectName;
        };
        this.setProjectName = (projectName) => {
            this.projectName = projectName;
        };
        this.getAppName = () => {
            return this.appName;
        };
        this.setAppName = (appName) => {
            this.appName = appName;
        };
        this.getAppId = () => {
            return this.appId;
        };
        this.setAppId = (appId) => {
            this.appId = appId;
        };
        this.getAppIcon = () => {
            return this.appIcon;
        };
        this.setAppIcon = (icon) => {
            this.appIcon = icon;
        };
        this.uploadAppIcon = (icon) => __awaiter(this, void 0, void 0, function* () {
            try {
                const isValidPng = _1.ASUtils.isValidPng(icon);
                if (!isValidPng) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_APP_ICON);
                }
                const formData = new FormData();
                formData.set("file", icon);
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("PUT", `/apps/${AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getId()}/icon`, formData);
                const file = data.data.appIcon;
                this.appIcon = file;
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.APP_ICON_SET_ERR);
            }
        });
        this.getFonts = () => {
            return this.fonts;
        };
        this.setFonts = (fonts) => {
            this.fonts = fonts;
        };
        this.getAppTheme = () => {
            return this.appTheme;
        };
        this.setTheme = (theme) => {
            this.appTheme = theme;
        };
        this.setEnableUnitTest = (isUnitTest) => {
            this.isUnitTestEnabled = isUnitTest;
        };
        this.getIsUnitTestEnabled = () => {
            return this.isUnitTestEnabled;
        };
        this.setIsMultiLanguage = (multiLanguageEnabled) => {
            this.isMultiLanguage = multiLanguageEnabled;
        };
        this.getIsMultiLanguage = () => {
            return this.isMultiLanguage;
        };
        this.setAppStudioVersion = (version) => {
            this.appStudioVersion = version;
        };
        this.getAppStudioVersion = () => {
            return this.appStudioVersion;
        };
        this.setLanguages = (language) => {
            this.languages = language;
        };
        this.addLanguage = (language) => {
            this.languages.push(language);
        };
        this.getLanguages = () => {
            return this.languages;
        };
        this.getRootPath = () => {
            return this.rootPath;
        };
        this.setRootPath = (rootPath) => {
            this.rootPath = rootPath;
        };
        this.getProjectPath = () => {
            return this.projectPath;
        };
        this.setProjectPath = (projectPath) => {
            this.projectPath = projectPath;
        };
        this.setPlugins = (plugins) => {
            this.plugins = plugins;
        };
        this.getPlugins = () => {
            return this.plugins;
        };
        this.setEnableAutomatedTesting = (automatedTesting) => {
            this.enableAutomatedTesting = automatedTesting;
        };
        this.getEnableAutomatedTesting = () => {
            return this.enableAutomatedTesting;
        };
        if (applicationConfiguration) {
            this.projectName = applicationConfiguration === null || applicationConfiguration === void 0 ? void 0 : applicationConfiguration.projectName;
            this.appName = applicationConfiguration === null || applicationConfiguration === void 0 ? void 0 : applicationConfiguration.appName;
            this.appId = applicationConfiguration === null || applicationConfiguration === void 0 ? void 0 : applicationConfiguration.appId;
            this.appIcon = applicationConfiguration === null || applicationConfiguration === void 0 ? void 0 : applicationConfiguration.appIcon;
            this.fonts = applicationConfiguration === null || applicationConfiguration === void 0 ? void 0 : applicationConfiguration.fonts;
            this.appTheme = applicationConfiguration === null || applicationConfiguration === void 0 ? void 0 : applicationConfiguration.appTheme;
        }
    }
}
exports.ASAppConfig = ASAppConfig;
