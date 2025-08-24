"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASEnvironment = void 0;
class ASEnvironment {
    constructor() {
        this.setId = (id) => {
            this.id = id;
        };
        this.getId = () => {
            return this.id;
        };
        this.setEnvironmentType = (environment) => {
            this.environmentType = environment;
        };
        this.getEnvironmentType = () => {
            return this.environmentType;
        };
        this.setAttribute = (attribute) => {
            this.attribute = attribute;
        };
        this.getAttribute = () => {
            return this.attribute;
        };
        this.setValue = (value) => {
            this.value = value;
        };
        this.getValue = () => {
            return this.value;
        };
    }
}
exports.ASEnvironment = ASEnvironment;
