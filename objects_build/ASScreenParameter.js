"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASScreenParameter = void 0;
const ASObject_1 = require("./ASObject");
const uuid_1 = require("uuid");
class ASScreenParameter extends ASObject_1.ASObject {
    constructor() {
        super();
        this.setDataType = (dataType) => {
            this.type = dataType;
        };
        this.setId((0, uuid_1.v4)());
    }
    getDataType() {
        return this.type;
    }
}
exports.ASScreenParameter = ASScreenParameter;
