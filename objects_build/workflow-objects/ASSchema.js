"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASSchema = void 0;
class ASSchema {
    constructor() {
        this.setName = (name) => {
            this.name = name;
        };
        this.getName = () => {
            return this.name;
        };
        this.setType = (type) => {
            this.type = type;
        };
        this.getType = () => {
            return this.type;
        };
        this.setRequired = (required) => {
            this.required = required;
        };
        this.getRequired = () => {
            return this.required;
        };
        this.setValue = (value) => {
            this.value = value;
        };
        this.getValue = () => {
            return this.value;
        };
    }
}
exports.ASSchema = ASSchema;
