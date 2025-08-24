import { ASRequest } from "./ASRequest";
import { ASResponse } from "./ASResponse";
import { ASService } from "./ASService";

export type METHOD_TYPE =
  | "POST"
  | "PUT"
  | "GET"
  | "DELETE"
  | "PATCH"
  | "OPTIONS";

export class ASApi {
  private id: string;
  private description: string;
  private operationId: string;
  private method: METHOD_TYPE;
  private endpoint: string;
  private requestBody: ASRequest;
  private responses: ASResponse[] = [];
  private tag: string;
  private alias: string;
  private parent: ASService;
  private isBaseUrlRequired: boolean;

  public setId = (id: string) => {
    this.id = id;
  };

  public getId = (): string => {
    return this.id;
  };

  public setDescription = (description: string) => {
    this.description = description;
  };

  public getDescription = (): string => {
    return this.description;
  };

  public setOperationId = (operationId: string) => {
    this.operationId = operationId;
  };

  public getOperationId = (): string => {
    return this.operationId;
  };

  public setMethod = (method: METHOD_TYPE) => {
    this.method = method;
  };

  public getMethod = (): string => {
    return this.method;
  };

  public setEndpoint = (endpoint: string) => {
    this.endpoint = endpoint;
  };

  public getEndpoint = (): string => {
    return this.endpoint;
  };

  public setRequestBody = (requestBody: ASRequest) => {
    this.requestBody = requestBody;
  };

  public getRequestBody = (): ASRequest => {
    return this.requestBody;
  };

  public setResponses = (response: ASResponse) => {
    this.responses.push(response);
  };

  public getResponses = (): ASResponse[] => {
    return this.responses;
  };

  public setTag = (tag: string) => {
    this.tag = tag;
  };

  public getTag = (): string => {
    return this.tag;
  };

  public setAlias = (alias: string) => {
    this.alias = alias;
  };

  public getAlias = (): string => {
    return this.alias;
  };

  public setParent = (service: ASService) => {
    this.parent = service;
  };

  public getParent = (): ASService => {
    return this.parent;
  };

  public getIsBaseUrlRequired = () => {
    return this.isBaseUrlRequired;
  };

  public setIsBaseUrlRequired = (baseUrlRequired: boolean) => {
    this.isBaseUrlRequired = baseUrlRequired;
  };
}
