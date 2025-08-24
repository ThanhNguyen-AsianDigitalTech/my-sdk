import { ASEvent } from "./ASEvent";
import { ASObject } from "./ASObject";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ASEventHandlerTypes } from "./main/types";

export class ASSplashScreen extends ASObject {
  private timeOut: number;
  private backgroundColor: string;
  private appIconWidth: number;
  private appIconHeight: number;
  private appNameTextSize: number;
  private appNameTextColor: string;
  private appName: string;
  private eventOnAppLoad: ASEvent;

  constructor(splashScreen?: ASSplashScreen) {
    super();
    if (splashScreen) {
      this.timeOut = splashScreen?.timeOut;
      this.backgroundColor = splashScreen?.backgroundColor;
      this.appIconHeight = splashScreen?.appIconHeight;
      this.appIconWidth = splashScreen?.appIconWidth;
      this.appNameTextSize = splashScreen?.appNameTextSize;
      this.appNameTextColor = splashScreen?.appNameTextColor;
      this.appName = splashScreen?.appName;
    }
  }

  public getTimeOut = () => {
    return this.timeOut;
  };

  public setTimeOut = (timeout: number) => {
    this.timeOut = timeout;
  };

  public getBackgroundColor = () => {
    return this.backgroundColor;
  };

  public setBackgroundColor = (backgroundColor: string) => {
    this.backgroundColor = backgroundColor;
  };

  public getAppIconWidth = () => {
    return this.appIconWidth;
  };

  public setAppIconWidth = (iconWidth: number) => {
    this.appIconWidth = iconWidth;
  };

  public getAppIconHeight = () => {
    return this.appIconHeight;
  };

  public setAppIconHeight = (iconHeight: number) => {
    this.appIconHeight = iconHeight;
  };

  public getAppNameTextSize = () => {
    return this.appNameTextSize;
  };

  public setAppNameTextSize = (size: number) => {
    this.appNameTextSize = size;
  };

  public getAppNameTextColor = () => {
    return this.appNameTextColor;
  };

  public setAppNameTextColor = (color: string) => {
    this.appNameTextColor = color;
  };

  public getAppName = () => {
    return this.appName;
  };

  public setAppName = (appName: string) => {
    this.appName = appName;
  };

  public getEventOnAppLoad = () => {
    return this.eventOnAppLoad;
  };

  public setEventOnAppLoad = (
    eventHandlerType: ASEventHandlerTypes,
    eventHandler: string
  ) => {
    const event = new ASEvent("onLoad", eventHandlerType, eventHandler);
    this.eventOnAppLoad = event;
  };
}
