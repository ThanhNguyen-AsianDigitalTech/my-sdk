"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASApiOutput = void 0;
const ASSchema_1 = require("./ASSchema");
class ASApiOutput {
    constructor() {
        this.customeKey = {};
        this.body = new ASSchema_1.ASSchema();
    }
}
exports.ASApiOutput = ASApiOutput;
