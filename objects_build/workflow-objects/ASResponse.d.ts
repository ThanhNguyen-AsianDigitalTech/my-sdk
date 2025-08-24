import { ASConfigObject } from "../ASConfigObject";
export declare class ASResponse {
    private code;
    private contentType;
    private schema;
    setCode: (code: string) => void;
    getCode: () => string;
    setContentType: (contentType: string) => void;
    getContentType: () => string;
    setSchema: (schema: ASConfigObject) => void;
    getSchema: () => ASConfigObject;
}
