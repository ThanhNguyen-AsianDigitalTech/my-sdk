"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASRequest = void 0;
class ASRequest {
    constructor() {
        this.getContentType = () => {
            return this.contentType;
        };
        this.setContentType = (contentType) => {
            this.contentType = contentType;
        };
        this.getSchema = () => {
            return this.schema;
        };
        this.setSchema = (schema) => {
            this.schema = schema;
        };
    }
}
exports.ASRequest = ASRequest;
