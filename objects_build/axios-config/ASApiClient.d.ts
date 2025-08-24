import { AxiosInstance, AxiosResponse } from "axios";
import { ASConfigObject } from "../ASConfigObject";
import { ASAuthTypes } from "../main/types";
type ASMethods = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
declare class ASApiClient {
    private static _instance;
    private _axiosInstance;
    private accessToken;
    private tokenType;
    private baseUrl;
    private authUrl;
    private configurations;
    private authType;
    private constructor();
    setAccessToken: (accessToken: string) => void;
    getAccessToken: () => string;
    getClientKey: () => string;
    getClientSecret: () => string;
    static getInstance(): ASApiClient;
    setConfigurations(configs: ASConfigObject): void;
    setBaseUrl: (baseUrl: string) => void;
    getBaseUrl: () => string;
    setAuthorizationUrl: (baseUrl: string) => void;
    getAuthorizationUrl: () => string;
    setTokenType: (tokenType: string) => void;
    getTokenType: () => string;
    setAuthType: (authType: ASAuthTypes) => void;
    getAuthType: () => ASAuthTypes;
    configureAxios(): Promise<void>;
    getApiClient(): AxiosInstance;
    callApi(method: ASMethods, url: string, payload?: any, queryParams?: {
        [key: string]: any;
    }): Promise<AxiosResponse>;
    private getAuthorizeToken;
    private getAuthCredentials;
}
export declare const ASAPIClient: ASApiClient;
export {};
