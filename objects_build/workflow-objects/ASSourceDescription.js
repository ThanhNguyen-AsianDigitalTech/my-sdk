"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASSourceDescription = void 0;
const ASObject_1 = require("../ASObject");
class ASSourceDescription extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.setUrl = (url) => {
            this.url = url;
        };
        this.setType = (type) => {
            this.type = type;
        };
        this.getUrl = () => {
            return this.url;
        };
        this.getType = () => {
            return this.type;
        };
    }
}
exports.ASSourceDescription = ASSourceDescription;
