"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASResponse = void 0;
class ASResponse {
    constructor() {
        this.setCode = (code) => {
            this.code = code;
        };
        this.getCode = () => {
            return this.code;
        };
        this.setContentType = (contentType) => {
            this.contentType = contentType;
        };
        this.getContentType = () => {
            return this.contentType;
        };
        this.setSchema = (schema) => {
            this.schema = schema;
        };
        this.getSchema = () => {
            return this.schema;
        };
    }
}
exports.ASResponse = ASResponse;
