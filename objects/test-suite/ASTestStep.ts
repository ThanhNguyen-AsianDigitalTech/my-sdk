import { ASObject } from "../ASObject";
import { v4 as uuidV4 } from "uuid";

export class ASTestStep extends ASObject {
  // Element to perform the query i.e id, label
  private element: string;
  // Type of query i.e Query by id, label. See more in ASTestCaseQueryBy
  private type: string;
  // Type of query i.e Query by id, label. See more in ASTestCaseQueryAction
  private action: string;
  // Value to be set in the query i.e id, label
  private value: string;
  // If true, replaces value with value from process.env[value]. Useful for secrets like credentials.
  private envVar: boolean;
  // Current testing widget ID
  private widgetId: string;
  // If true, wraps the element in waitFor(...).toBeVisible() before applying the action.
  private waitForElement: boolean;
  // Time to wait (in milliseconds) after this step. Acts like setTimeout.
  private delay: number;
  // Timeout in milliseconds for waitFor actions (e.g., toBeVisible).
  private timeout: number;
  // If true, failure of this step won’t fail the test case. Useful for flaky or non-critical steps.
  private optional: boolean;
  // Number of times to retry this step if it fails. Default is 0. Retry logic is useful for network-related or unstable UI conditions.
  private retry: number;
  // If set to "before" or "after", takes a screenshot at that point in the step. Useful for visual test evidence.
  private screenshot: "before" | "after";
  // If true, runs pressBack() to dismiss the keyboard before or after this step
  private dismissKeyboard: boolean;

  constructor() {
    super();
    this.setId(uuidV4());
  }

  public setScreenshot = (screenshot: "before" | "after") => {
    this.screenshot = screenshot;
  };

  public getScreenshot = () => {
    return this.screenshot;
  };

  public setOptional = (optional: boolean) => {
    this.optional = optional;
  };

  public getOptional = () => {
    return this.optional;
  };

  public setDismissKeyboard = (dismissKeyboard: boolean) => {
    this.dismissKeyboard = dismissKeyboard;
  };

  public getDismissKeyboard = () => {
    return this.dismissKeyboard;
  };

  public setRetry = (retry: number) => {
    this.retry = retry;
  };

  public getRetry = () => {
    return this.retry;
  };

  public setTimeout = (timeout: number) => {
    this.timeout = timeout;
  };

  public getTimeout = () => {
    return this.timeout;
  };

  public setDelay = (delay: number) => {
    this.delay = delay;
  };

  public getDelay = () => {
    return this.delay;
  };

  public setWaitForElement = (waitForElement: boolean) => {
    this.waitForElement = waitForElement;
  };

  public getWaitForElement = () => {
    return this.waitForElement;
  };

  public setElement = (element: string) => {
    this.element = element;
  };

  public setType = (type: string) => {
    this.type = type;
  };

  public setAction = (action: string): void => {
    this.action = action;
  };

  public getAction = (): string => this.action;

  public setValue = (value: string): void => {
    this.value = value;
  };

  public setEnvVar = (envVar: boolean): void => {
    this.envVar = envVar;
  };

  public setWidgetId = (widgetId: string): void => {
    this.widgetId = widgetId;
  };

  public getElement = (): string => this.element;

  public getType = (): string => this.type;

  public getValue = (): string => this.value;

  public getEnvVar = (): boolean => this.envVar;

  public getWidgetId = (): string => this.widgetId;
}
