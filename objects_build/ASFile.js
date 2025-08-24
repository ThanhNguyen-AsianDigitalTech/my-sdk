"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASFile = void 0;
class ASFile {
    constructor() {
        this.getFileContent = () => {
            return this.fileContent;
        };
        this.setFileContent = (fileContent) => {
            this.fileContent = fileContent;
        };
        this.getContentType = () => {
            return this.contentType;
        };
        this.setContentType = (contentType) => {
            this.contentType = contentType;
        };
        this.getExtention = () => {
            return this.extention;
        };
        this.setExtention = (extention) => {
            this.extention = extention;
        };
        this.getMimeType = () => {
            return this.mimeType;
        };
        this.setMimeType = (mimeType) => {
            this.mimeType = mimeType;
        };
    }
}
exports.ASFile = ASFile;
