"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASWorkflowInfo = void 0;
class ASWorkflowInfo {
    constructor() {
        this.setTitle = (title) => {
            this.title = title;
        };
        this.getTitle = () => {
            return this.title;
        };
        this.setSummary = (summary) => {
            this.summary = summary;
        };
        this.getSummary = () => {
            return this.summary;
        };
        this.setDescription = (description) => {
            this.description = description;
        };
        this.getDescription = () => {
            return this.description;
        };
        this.setVersion = (version) => {
            this.version = version;
        };
        this.getVersion = () => {
            return this.version;
        };
    }
}
exports.ASWorkflowInfo = ASWorkflowInfo;
