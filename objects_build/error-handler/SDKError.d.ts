import { Error_Name } from "./ErrorConstants";
export declare class SDKError extends Error {
    name: Error_Name;
    message: string;
    cause: any;
    constructor(name: Error_Name, message: string, cause?: any);
}
