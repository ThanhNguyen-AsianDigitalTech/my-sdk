import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import { ERROR_MESSAGES } from "../error-handler/ErrorConstants";
import { ASConfigObject } from "../ASConfigObject";
import { AppStudioSDK } from "./AppStudioSDK";
import { ASAuthTypes } from "../main/types";
import { ASUtils } from "../main/ASUtils";
import { ASClientEnvironmentEnum } from "../main/enums";

// const FALLBACK_BASE_URL =
//   "https://api-wso2-neobank-dev.101digital.io/appstudio-application-service/1.0.0";

type ASMethods = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

class ASApiClient {
  private static _instance: ASApiClient;
  private _axiosInstance: AxiosInstance;
  private accessToken: string = "";
  private tokenType: string = "";
  private baseUrl: string = "";
  private authUrl: string = "";
  private configurations: ASConfigObject = {};
  private authType: ASAuthTypes;

  private constructor() {}

  public setAccessToken = (accessToken: string) => {
    this.accessToken = accessToken;
  };

  public getAccessToken = (): string => {
    return this.accessToken;
  };

  public getClientKey = (): string => {
    return this.configurations["clientKey"] as string;
  };

  public getClientSecret = (): string => {
    return this.configurations["clientSecret"] as string;
  };

  public static getInstance(): ASApiClient {
    if (!ASApiClient._instance) {
      ASApiClient._instance = new ASApiClient();
    }
    return ASApiClient._instance;
  }

  public setConfigurations(configs: ASConfigObject) {
    this.configurations = configs;
  }

  public setBaseUrl = (baseUrl: string) => {
    if (!baseUrl || typeof baseUrl !== "string") {
      throw new Error(ERROR_MESSAGES.BASE_URL_NT_PROVIDED);
    }
    const url = new URL(baseUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error(ERROR_MESSAGES.BASE_URL_INVALID_PROTOCOL);
    }
    this.baseUrl = baseUrl;
  };

  public getBaseUrl = (): string => {
    return this.baseUrl;
  };

  public setAuthorizationUrl = (baseUrl: string) => {
    if (!baseUrl || typeof baseUrl !== "string") {
      throw new Error(ERROR_MESSAGES.BASE_URL_NT_PROVIDED);
    }
    const url = new URL(baseUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error(ERROR_MESSAGES.BASE_URL_INVALID_PROTOCOL);
    }
    this.authUrl = baseUrl;
  };

  public getAuthorizationUrl = () => {
    return this.authUrl;
  };

  public setTokenType = (tokenType: string) => {
    this.tokenType = tokenType;
  };

  public getTokenType = (): string => {
    return this.tokenType;
  };

  public setAuthType = (authType: ASAuthTypes) => {
    this.authType = authType;
  };

  public getAuthType = (): ASAuthTypes => {
    return this.authType;
  };

  public async configureAxios() {
    if (!this.getAccessToken() && this.getAuthType() === "Bearer") {
      await this.getAuthorizeToken();
    }
    if (this.getAuthType() === "InheritFromParent" || !this._axiosInstance) {
      this._axiosInstance = axios.create({
        baseURL: this.getBaseUrl(),
        timeout: 50000,
        headers: {
          ...(this.getAuthType() === "Bearer" && {
            Authorization: `${this.getTokenType()} ${this.getAccessToken()}`,
          }),
          ...((this.getAuthType() === "ApiKey" ||
            this.getAuthType() === "InheritFromParent") && {
            ...this.configurations,
          }),
        },
      });
    }

    this._axiosInstance.interceptors.response.use(
      (response: any) => response,
      async (error: any) => {
        const originalRequest = error.config;

        // Ensure we only retry once per request
        if (error.response && error.response.status === 401) {
          if (originalRequest._retry) {
            console.error("🚨 Request already retried, rejecting...");
            return Promise.reject(error);
          }
          originalRequest._retry = true; // Mark as retried

          if (this.getAuthType() === "Bearer") {
            await this.getAuthorizeToken();
            const newToken = `${this.getTokenType()} ${this.getAccessToken()}`;

            if (!newToken || newToken.includes("undefined")) {
              console.error(
                "🚨 Invalid new token received, rejecting request."
              );
              return Promise.reject(error);
            }

            originalRequest.headers.Authorization = newToken;

            return this._axiosInstance(originalRequest);
          } else if (this.getAuthType() === "InheritFromParent") {
            const unAuthorizedCallBack = AppStudioSDK.getUnAuthorizedCb();
            if (unAuthorizedCallBack) {
              try {
                const tokenData = await unAuthorizedCallBack();

                let token: string | undefined;
                if (typeof tokenData === "object" && tokenData !== null) {
                  token =
                    tokenData?.accessToken || tokenData?.data?.accessToken;
                }

                if (!token) {
                  console.error(
                    "🚨 No valid token received from callback, rejecting request."
                  );
                  return Promise.reject(error);
                }

                const updatedToken = `Bearer ${token}`;
                this.setAccessToken(token);
                this.setTokenType("Bearer");
                AppStudioSDK.setConfigKey("Authorization", updatedToken);
                this._axiosInstance.defaults.headers["Authorization"] =
                  updatedToken;
                originalRequest.headers.Authorization = updatedToken;

                return this._axiosInstance(originalRequest);
              } catch (callbackError) {
                console.error(
                  "🚨 Error in UnAuthorized Callback:",
                  callbackError
                );
                return Promise.reject(callbackError);
              }
            }
          }
        }

        return Promise.reject(error);
      }
    );
  }

  public getApiClient(): AxiosInstance {
    if (!this._axiosInstance) {
      throw new Error(ERROR_MESSAGES.SDK_API_CLNT_NOT_CONFIGURED);
    }
    return this._axiosInstance;
  }

  public async callApi(
    method: ASMethods,
    url: string,
    payload?: any,
    queryParams?: { [key: string]: any }
  ): Promise<AxiosResponse> {
    try {
      const config: AxiosRequestConfig = {
        method: method,
        url: url,
        data: payload,
        params: { ...queryParams },
      };
      const response: AxiosResponse = await this._axiosInstance(config);
      return response;
    } catch (e) {
      throw e;
    }
  }

  private async getAuthorizeToken(): Promise<void> {
    // Validate and get auth credentials
    const clientKey = this.getClientKey();
    const clientSecret = this.getClientSecret();

    if (!clientKey || !clientSecret) {
      throw new Error(ERROR_MESSAGES.AUTH_CRD_NOT_PROVIDED); // Error if credentials are missing
    }
    const authCredentials = this.getAuthCredentials(clientKey, clientSecret);
    // Create Axios instance for authentication
    const authInstance = axios.create({
      timeout: 10000, // Increased timeout to 10 seconds
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${authCredentials}`,
      },
    });

    try {
      // Make API call to fetch the token
      const response = await authInstance.post(this.getAuthorizationUrl(), {
        grant_type: "client_credentials",
        scope: "timestampt", // Move to constants or config if dynamic
      });

      // Store the token and type
      const { access_token, token_type } = response.data;

      this.setAccessToken(access_token);
      this.setTokenType(token_type);
    } catch (error: any) {
      // Log the error for debugging
      console.error("Error fetching authorization token:", error);

      // Rethrow a meaningful error
      throw new Error(
        error.response?.data?.error_description ||
          ERROR_MESSAGES.FAILED_TO_FETCH_TOKEN
      );
    }
  }

  private getAuthCredentials = (key: string, value: string): string => {
    let authCredentials = "";
    const clientEnvironment = ASUtils.getClientEnvironment();
    if (clientEnvironment === ASClientEnvironmentEnum.REACT_JS) {
      authCredentials = window.btoa(`${key}:${value}`);
    } else {
      authCredentials = Buffer.from(`${key}:${value}`, "utf8").toString(
        "base64"
      );
    }

    return authCredentials;
  };
}

export const ASAPIClient = ASApiClient.getInstance();
