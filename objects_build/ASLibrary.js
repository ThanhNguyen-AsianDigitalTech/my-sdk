"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASLibrary = void 0;
const ASObjectList_1 = require("./ASObjectList");
class ASLibrary extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.setId = (id) => {
            this.id = id;
        };
        this.getId = () => {
            return this.id;
        };
        this.setName = (name) => {
            this.name = name;
        };
        this.getName = () => {
            return this.name;
        };
        this.setSummary = (summary) => {
            this.summary = summary;
        };
        this.getSummary = () => {
            return this.summary;
        };
        this.getVersion = () => {
            return this.version;
        };
        this.setVersion = (version) => {
            this.version = version;
        };
    }
}
exports.ASLibrary = ASLibrary;
