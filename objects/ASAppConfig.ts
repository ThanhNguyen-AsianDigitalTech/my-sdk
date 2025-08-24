import { ASUtils } from ".";
import { ASConfigObject } from "./ASConfigObject";
import { ASObject } from "./ASObject";
import { ASPlugin } from "./ASPlugin";
import { ASTheme } from "./ASTheme";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ERROR_MESSAGES, Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";

export class ASAppConfig extends ASObject {
  private projectName: string;
  private appName: string;
  private appId: string;
  private appIcon: string;
  private fonts: ASConfigObject = {};
  private appTheme: ASTheme;
  private isUnitTestEnabled: boolean;
  private isMultiLanguage: boolean;
  private plugins: ASPlugin[] = [];
  private appStudioVersion: string;
  private languages: string[] = [];
  private rootPath?: string;
  private projectPath?: string;
  private enableAutomatedTesting: boolean;

  constructor(applicationConfiguration?: ASAppConfig) {
    super();
    if (applicationConfiguration) {
      this.projectName = applicationConfiguration?.projectName;
      this.appName = applicationConfiguration?.appName;
      this.appId = applicationConfiguration?.appId;
      this.appIcon = applicationConfiguration?.appIcon;
      this.fonts = applicationConfiguration?.fonts;
      this.appTheme = applicationConfiguration?.appTheme;
    }
  }

  public getProjectName = () => {
    return this.projectName;
  };

  public setProjectName = (projectName: string) => {
    this.projectName = projectName;
  };

  public getAppName = () => {
    return this.appName;
  };

  public setAppName = (appName: string) => {
    this.appName = appName;
  };

  public getAppId = () => {
    return this.appId;
  };

  public setAppId = (appId: string) => {
    this.appId = appId;
  };

  public getAppIcon = () => {
    return this.appIcon;
  };

  public setAppIcon = (icon: string) => {
    this.appIcon = icon;
  };

  public uploadAppIcon = async (icon: File) => {
    try {
      const isValidPng = ASUtils.isValidPng(icon);
      if (!isValidPng) {
        throw new Error(ERROR_MESSAGES.INVALID_APP_ICON);
      }

      const formData = new FormData();
      formData.set("file", icon);

      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "PUT",
        `/apps/${AppStudioSDK.getAppManager().getCurrentApp().getId()}/icon`,
        formData
      );

      const file = data.data.appIcon;

      this.appIcon = file;
    } catch (err) {
      throwError(err, Error_Name.APP_ICON_SET_ERR);
    }
  };

  public getFonts = () => {
    return this.fonts;
  };

  public setFonts = (fonts: ASConfigObject) => {
    this.fonts = fonts;
  };

  public getAppTheme = () => {
    return this.appTheme;
  };

  public setTheme = (theme: ASTheme) => {
    this.appTheme = theme;
  };

  public setEnableUnitTest = (isUnitTest: boolean) => {
    this.isUnitTestEnabled = isUnitTest;
  };

  public getIsUnitTestEnabled = () => {
    return this.isUnitTestEnabled;
  };

  public setIsMultiLanguage = (multiLanguageEnabled: boolean) => {
    this.isMultiLanguage = multiLanguageEnabled;
  };

  public getIsMultiLanguage = () => {
    return this.isMultiLanguage;
  };

  public setAppStudioVersion = (version: string) => {
    this.appStudioVersion = version;
  };

  public getAppStudioVersion = () => {
    return this.appStudioVersion;
  };

  public setLanguages = (language: string[]) => {
    this.languages = language;
  };

  public addLanguage = (language: string) => {
    this.languages.push(language);
  };

  public getLanguages = () => {
    return this.languages;
  };

  public getRootPath = () => {
    return this.rootPath;
  };

  public setRootPath = (rootPath: string) => {
    this.rootPath = rootPath;
  };

  public getProjectPath = () => {
    return this.projectPath;
  };

  public setProjectPath = (projectPath: string) => {
    this.projectPath = projectPath;
  };

  public setPlugins = (plugins: ASPlugin[]) => {
    this.plugins = plugins;
  };

  public getPlugins = (): ASPlugin[] => {
    return this.plugins;
  };

  public setEnableAutomatedTesting = (automatedTesting: boolean) => {
    this.enableAutomatedTesting = automatedTesting;
  };

  public getEnableAutomatedTesting = (): boolean => {
    return this.enableAutomatedTesting;
  };
}
