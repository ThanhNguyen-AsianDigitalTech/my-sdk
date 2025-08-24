"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASFile = void 0;
class ASFile {
    constructor() {
        this.getContent = () => {
            return this.fileContent;
        };
        this.getContentType = () => {
            return this.contentType;
        };
        this.getExtention = () => {
            return this.extention;
        };
        this.getMimeType = () => {
            return this.mimeType;
        };
        this.setFileContent = (fileContent) => {
            this.fileContent = fileContent;
        };
        this.setContentType = (contentType) => {
            this.contentType = contentType;
        };
        this.setExtention = (extention) => {
            this.extention = extention;
        };
        this.setMimeType = (mimeType) => {
            this.mimeType = mimeType;
        };
    }
}
exports.ASFile = ASFile;
