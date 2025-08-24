import { ASConfigObject } from "../ASConfigObject";
import { ASHistoryManager } from "../main/ASHistoryManager";
import { ASAPIClient } from "./ASApiClient";
import { ASThemeManager } from "../main/ASThemeManager"; // Import the ASThemeManager
import { ASAppManager } from "../main/ASAppManager";
import { ASStateTypes } from "../main/enums";
import { ERROR_MESSAGES, Error_Name } from "../error-handler/ErrorConstants";
import { throwError } from "../error-handler/ErrorHandler";
import { ASAuthTypes } from "../main/types";

class AppStudioSDKClient {
  private static _instance: AppStudioSDKClient;
  private configurations: ASConfigObject = {};
  private historyManager: ASHistoryManager;
  private themeManager: ASThemeManager; // Add the theme manager
  private appManager: ASAppManager;
  private appState: ASStateTypes = ASStateTypes.LOADED;
  private unAuthCallbackFunc?: (param?: any) => Record<string, any>;
  private storageBaseUrl: string;

  public static getInstance = (): AppStudioSDKClient => {
    if (!AppStudioSDKClient._instance) {
      AppStudioSDKClient._instance = new AppStudioSDKClient();
    }

    return AppStudioSDKClient._instance;
  };

  public setConfigKey = (key: string, value: string) => {
    this.configurations[key] = value;
  };

  public getConfigs = () => {
    return this.configurations;
  };

  public setBaseUrl = (baseUrl: string) => {
    ASAPIClient.setBaseUrl(baseUrl);
  };

  public setAuthType = <T extends ASAuthTypes>(
    authType: T,
    value: T extends "ApiKey"
      ? string
      : T extends "Bearer"
      ? { clientKey: string; clientSecret: string }
      : any
  ) => {
    ASAPIClient.setAuthType(authType);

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
          this.setConfigKey(key, val as string);
        });
        break;
    }
  };

  public setAuthorizationUrl = (url: string) => {
    ASAPIClient.setAuthorizationUrl(url);
  };

  public getApiClient = async (): Promise<typeof ASAPIClient> => {
    if (!ASAPIClient.getBaseUrl()) {
      throw new Error(ERROR_MESSAGES.BASE_URL_NT_PROVIDED);
    }

    if (
      ASAPIClient.getAuthType() === "Bearer" &&
      !ASAPIClient.getAuthorizationUrl()
    ) {
      throw new Error(ERROR_MESSAGES.AUTH_URL_NT_PROVIDED);
    }

    ASAPIClient.setConfigurations(this.configurations);

    await ASAPIClient.configureAxios();
    return ASAPIClient;
  };

  public setToken = (token: string) => {
    this.configurations["accessToken"] = token;
  };

  public getHistoryManager = (): ASHistoryManager => {
    return this.historyManager;
  };

  public setHistoryManager = (historyManager: ASHistoryManager) => {
    this.historyManager = historyManager;
  };

  // Method to get the theme manager
  public getThemeManager = (): ASThemeManager => {
    return this.themeManager;
  };

  // Method to set the theme manager
  public setThemeManager = (themeManager: ASThemeManager) => {
    this.themeManager = themeManager;
  };

  public getAppManager = (): ASAppManager => {
    return this.appManager;
  };

  public setAppManager = (asApp: ASAppManager) => {
    this.appManager = asApp;
  };

  public setAppState = (state: ASStateTypes) => {
    this.appState = state;
  };

  public getAppState = (): ASStateTypes => {
    return this.appState;
  };

  // eslint-disable-next-line no-unused-vars
  public setUnAuthorizeCb = (func: (param?: any) => Record<string, any>) => {
    this.unAuthCallbackFunc = func;
  };

  public getUnAuthorizedCb = () => {
    return this.unAuthCallbackFunc;
  };

  public connectGit = async (provider: string, code: string) => {
    try {
      const payload = { code, provider };
      const client = await this.getApiClient();
      const { data } = await client.callApi(
        "POST",
        `/repo-connections/connect-git`,
        payload
      );

      return data;
    } catch (e) {
      throwError(e, Error_Name.GIT_CNCT_ERR);
    }
  };

  public getConnectionGit = async () => {
    try {
      const client = await this.getApiClient();
      const { data } = await client.callApi("GET", `/repo-connections`);

      return data;
    } catch (e) {
      throwError(e, Error_Name.GIT_CNCT_ERR);
    }
  };

  public setStorageBaseUrl = (baseUrl: string) => {
    this.storageBaseUrl = baseUrl;
  };

  public getStorageBaseUrl = () => {
    return this.storageBaseUrl;
  };
}

export const AppStudioSDK = AppStudioSDKClient.getInstance();
