import { ASObject } from "../ASObject";
import { ASApi, METHOD_TYPE } from "./ASApi";
export declare class ASService extends ASObject {
    private baseUrl;
    private apis;
    private serviceName;
    loadOpenApiDoc(url: string): void;
    setName: (name: string) => void;
    addApi: (endpoint: string, method: METHOD_TYPE) => ASApi;
    getBaseUrl: () => string;
    setBaseUrl: (baseUrl: string) => void;
    setApis: (api: ASApi[]) => void;
    getApis: () => ASApi[];
}
