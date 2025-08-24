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
exports.ASAPIClient = void 0;
const axios_1 = __importDefault(require("axios"));
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const AppStudioSDK_1 = require("./AppStudioSDK");
const ASUtils_1 = require("../main/ASUtils");
const enums_1 = require("../main/enums");
class ASApiClient {
    constructor() {
        this.accessToken = "";
        this.tokenType = "";
        this.baseUrl = "";
        this.authUrl = "";
        this.configurations = {};
        this.setAccessToken = (accessToken) => {
            this.accessToken = accessToken;
        };
        this.getAccessToken = () => {
            return this.accessToken;
        };
        this.getClientKey = () => {
            return this.configurations["clientKey"];
        };
        this.getClientSecret = () => {
            return this.configurations["clientSecret"];
        };
        this.setBaseUrl = (baseUrl) => {
            if (!baseUrl || typeof baseUrl !== "string") {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.BASE_URL_NT_PROVIDED);
            }
            const url = new URL(baseUrl);
            if (url.protocol !== "http:" && url.protocol !== "https:") {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.BASE_URL_INVALID_PROTOCOL);
            }
            this.baseUrl = baseUrl;
        };
        this.getBaseUrl = () => {
            return this.baseUrl;
        };
        this.setAuthorizationUrl = (baseUrl) => {
            if (!baseUrl || typeof baseUrl !== "string") {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.BASE_URL_NT_PROVIDED);
            }
            const url = new URL(baseUrl);
            if (url.protocol !== "http:" && url.protocol !== "https:") {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.BASE_URL_INVALID_PROTOCOL);
            }
            this.authUrl = baseUrl;
        };
        this.getAuthorizationUrl = () => {
            return this.authUrl;
        };
        this.setTokenType = (tokenType) => {
            this.tokenType = tokenType;
        };
        this.getTokenType = () => {
            return this.tokenType;
        };
        this.setAuthType = (authType) => {
            this.authType = authType;
        };
        this.getAuthType = () => {
            return this.authType;
        };
        this.getAuthCredentials = (key, value) => {
            let authCredentials = "";
            const clientEnvironment = ASUtils_1.ASUtils.getClientEnvironment();
            if (clientEnvironment === enums_1.ASClientEnvironmentEnum.REACT_JS) {
                authCredentials = window.btoa(`${key}:${value}`);
            }
            else {
                authCredentials = Buffer.from(`${key}:${value}`, "utf8").toString("base64");
            }
            return authCredentials;
        };
    }
    static getInstance() {
        if (!ASApiClient._instance) {
            ASApiClient._instance = new ASApiClient();
        }
        return ASApiClient._instance;
    }
    setConfigurations(configs) {
        this.configurations = configs;
    }
    configureAxios() {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.getAccessToken() && this.getAuthType() === "Bearer") {
                yield this.getAuthorizeToken();
            }
            if (this.getAuthType() === "InheritFromParent" || !this._axiosInstance) {
                this._axiosInstance = axios_1.default.create({
                    baseURL: this.getBaseUrl(),
                    timeout: 50000,
                    headers: Object.assign(Object.assign({}, (this.getAuthType() === "Bearer" && {
                        Authorization: `${this.getTokenType()} ${this.getAccessToken()}`,
                    })), ((this.getAuthType() === "ApiKey" ||
                        this.getAuthType() === "InheritFromParent") && Object.assign({}, this.configurations))),
                });
            }
            this._axiosInstance.interceptors.response.use((response) => response, (error) => __awaiter(this, void 0, void 0, function* () {
                var _a;
                const originalRequest = error.config;
                // Ensure we only retry once per request
                if (error.response && error.response.status === 401) {
                    if (originalRequest._retry) {
                        console.error("🚨 Request already retried, rejecting...");
                        return Promise.reject(error);
                    }
                    originalRequest._retry = true; // Mark as retried
                    if (this.getAuthType() === "Bearer") {
                        yield this.getAuthorizeToken();
                        const newToken = `${this.getTokenType()} ${this.getAccessToken()}`;
                        if (!newToken || newToken.includes("undefined")) {
                            console.error("🚨 Invalid new token received, rejecting request.");
                            return Promise.reject(error);
                        }
                        originalRequest.headers.Authorization = newToken;
                        return this._axiosInstance(originalRequest);
                    }
                    else if (this.getAuthType() === "InheritFromParent") {
                        const unAuthorizedCallBack = AppStudioSDK_1.AppStudioSDK.getUnAuthorizedCb();
                        if (unAuthorizedCallBack) {
                            try {
                                const tokenData = yield unAuthorizedCallBack();
                                let token;
                                if (typeof tokenData === "object" && tokenData !== null) {
                                    token =
                                        (tokenData === null || tokenData === void 0 ? void 0 : tokenData.accessToken) || ((_a = tokenData === null || tokenData === void 0 ? void 0 : tokenData.data) === null || _a === void 0 ? void 0 : _a.accessToken);
                                }
                                if (!token) {
                                    console.error("🚨 No valid token received from callback, rejecting request.");
                                    return Promise.reject(error);
                                }
                                const updatedToken = `Bearer ${token}`;
                                this.setAccessToken(token);
                                this.setTokenType("Bearer");
                                AppStudioSDK_1.AppStudioSDK.setConfigKey("Authorization", updatedToken);
                                this._axiosInstance.defaults.headers["Authorization"] =
                                    updatedToken;
                                originalRequest.headers.Authorization = updatedToken;
                                return this._axiosInstance(originalRequest);
                            }
                            catch (callbackError) {
                                console.error("🚨 Error in UnAuthorized Callback:", callbackError);
                                return Promise.reject(callbackError);
                            }
                        }
                    }
                }
                return Promise.reject(error);
            }));
        });
    }
    getApiClient() {
        if (!this._axiosInstance) {
            throw new Error(ErrorConstants_1.ERROR_MESSAGES.SDK_API_CLNT_NOT_CONFIGURED);
        }
        return this._axiosInstance;
    }
    callApi(method, url, payload, queryParams) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const config = {
                    method: method,
                    url: url,
                    data: payload,
                    params: Object.assign({}, queryParams),
                };
                const response = yield this._axiosInstance(config);
                return response;
            }
            catch (e) {
                throw e;
            }
        });
    }
    getAuthorizeToken() {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function* () {
            // Validate and get auth credentials
            const clientKey = this.getClientKey();
            const clientSecret = this.getClientSecret();
            if (!clientKey || !clientSecret) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.AUTH_CRD_NOT_PROVIDED); // Error if credentials are missing
            }
            const authCredentials = this.getAuthCredentials(clientKey, clientSecret);
            // Create Axios instance for authentication
            const authInstance = axios_1.default.create({
                timeout: 10000,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Basic ${authCredentials}`,
                },
            });
            try {
                // Make API call to fetch the token
                const response = yield authInstance.post(this.getAuthorizationUrl(), {
                    grant_type: "client_credentials",
                    scope: "timestampt", // Move to constants or config if dynamic
                });
                // Store the token and type
                const { access_token, token_type } = response.data;
                this.setAccessToken(access_token);
                this.setTokenType(token_type);
            }
            catch (error) {
                // Log the error for debugging
                console.error("Error fetching authorization token:", error);
                // Rethrow a meaningful error
                throw new Error(((_b = (_a = error.response) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.error_description) ||
                    ErrorConstants_1.ERROR_MESSAGES.FAILED_TO_FETCH_TOKEN);
            }
        });
    }
}
exports.ASAPIClient = ASApiClient.getInstance();
