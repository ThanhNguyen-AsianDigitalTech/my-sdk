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
exports.AppStudioSDK = void 0;
const ASApiClient_1 = require("./ASApiClient");
const enums_1 = require("../main/enums");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
class AppStudioSDKClient {
    constructor() {
        this.configurations = {};
        this.appState = enums_1.ASStateTypes.LOADED;
        this.setConfigKey = (key, value) => {
            this.configurations[key] = value;
        };
        this.getConfigs = () => {
            return this.configurations;
        };
        this.setBaseUrl = (baseUrl) => {
            ASApiClient_1.ASAPIClient.setBaseUrl(baseUrl);
        };
        this.setAuthType = (authType, value) => {
            ASApiClient_1.ASAPIClient.setAuthType(authType);
            switch (authType) {
                case "ApiKey":
                    this.setConfigKey("X-Api-Key", value);
                    break;
                case "Bearer":
                    this.setConfigKey("clientKey", value.clientKey);
                    this.setConfigKey("clientSecret", value.clientSecret);
                    break;
                case "InheritFromParent":
                    Object.entries(value).forEach(([key, val]) => {
                        this.setConfigKey(key, val);
                    });
                    break;
            }
        };
        this.setAuthorizationUrl = (url) => {
            ASApiClient_1.ASAPIClient.setAuthorizationUrl(url);
        };
        this.getApiClient = () => __awaiter(this, void 0, void 0, function* () {
            if (!ASApiClient_1.ASAPIClient.getBaseUrl()) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.BASE_URL_NT_PROVIDED);
            }
            if (ASApiClient_1.ASAPIClient.getAuthType() === "Bearer" &&
                !ASApiClient_1.ASAPIClient.getAuthorizationUrl()) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.AUTH_URL_NT_PROVIDED);
            }
            ASApiClient_1.ASAPIClient.setConfigurations(this.configurations);
            yield ASApiClient_1.ASAPIClient.configureAxios();
            return ASApiClient_1.ASAPIClient;
        });
        this.setToken = (token) => {
            this.configurations["accessToken"] = token;
        };
        this.getHistoryManager = () => {
            return this.historyManager;
        };
        this.setHistoryManager = (historyManager) => {
            this.historyManager = historyManager;
        };
        // Method to get the theme manager
        this.getThemeManager = () => {
            return this.themeManager;
        };
        // Method to set the theme manager
        this.setThemeManager = (themeManager) => {
            this.themeManager = themeManager;
        };
        this.getAppManager = () => {
            return this.appManager;
        };
        this.setAppManager = (asApp) => {
            this.appManager = asApp;
        };
        this.setAppState = (state) => {
            this.appState = state;
        };
        this.getAppState = () => {
            return this.appState;
        };
        // eslint-disable-next-line no-unused-vars
        this.setUnAuthorizeCb = (func) => {
            this.unAuthCallbackFunc = func;
        };
        this.getUnAuthorizedCb = () => {
            return this.unAuthCallbackFunc;
        };
        this.connectGit = (provider, code) => __awaiter(this, void 0, void 0, function* () {
            try {
                const payload = { code, provider };
                const client = yield this.getApiClient();
                const { data } = yield client.callApi("POST", `/repo-connections/connect-git`, payload);
                return data;
            }
            catch (e) {
                (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.GIT_CNCT_ERR);
            }
        });
        this.getConnectionGit = () => __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield this.getApiClient();
                const { data } = yield client.callApi("GET", `/repo-connections`);
                return data;
            }
            catch (e) {
                (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.GIT_CNCT_ERR);
            }
        });
        this.setStorageBaseUrl = (baseUrl) => {
            this.storageBaseUrl = baseUrl;
        };
        this.getStorageBaseUrl = () => {
            return this.storageBaseUrl;
        };
    }
}
AppStudioSDKClient.getInstance = () => {
    if (!AppStudioSDKClient._instance) {
        AppStudioSDKClient._instance = new AppStudioSDKClient();
    }
    return AppStudioSDKClient._instance;
};
exports.AppStudioSDK = AppStudioSDKClient.getInstance();
