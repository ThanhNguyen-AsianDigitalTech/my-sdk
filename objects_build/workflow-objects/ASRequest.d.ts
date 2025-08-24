import { ASConfigObject } from "../ASConfigObject";
export declare class ASRequest {
    private contentType;
    private schema;
    getContentType: () => string;
    setContentType: (contentType: string) => void;
    getSchema: () => ASConfigObject;
    setSchema: (schema: ASConfigObject) => void;
}
