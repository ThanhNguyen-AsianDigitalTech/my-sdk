import { ASObject } from "../ASObject";
import { ASApi, METHOD_TYPE } from "./ASApi";

export class ASService extends ASObject {
  private baseUrl: string;
  private apis: ASApi[] = [];
  private serviceName: string;

  public loadOpenApiDoc(url: string) {
    console.log("url >> ", url);
  }

  public setName = (name: string) => {
    this.serviceName = name;
    this.name = name;
  };

  public addApi = (endpoint: string, method: METHOD_TYPE) => {
    const api = new ASApi();
    api.setEndpoint(endpoint);
    api.setMethod(method);
    this.apis.push(api);

    return api;
  };

  public getBaseUrl = () => {
    return this.baseUrl;
  };

  public setBaseUrl = (baseUrl: string) => {
    this.baseUrl = baseUrl;
  };

  public setApis = (api: ASApi[]) => {
    this.apis = api;
  };

  public getApis = () => {
    return this.apis;
  };
}
