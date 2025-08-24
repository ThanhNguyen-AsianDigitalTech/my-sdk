"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASTestData = void 0;
const ASObject_1 = require("../ASObject");
class ASTestData extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.setValue = (value) => {
            this.value = value;
        };
        this.setType = (type) => {
            this.type = type;
        };
        this.getType = () => {
            return this.type;
        };
        this.setIsLock = (isLock) => {
            this.isLock = isLock;
        };
        this.getIsLock = () => {
            return this.isLock;
        };
    }
    getValue() {
        return this.value;
    }
}
exports.ASTestData = ASTestData;
