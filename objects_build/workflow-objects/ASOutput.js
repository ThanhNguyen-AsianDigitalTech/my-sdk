"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASOutput = void 0;
const ASParameter_1 = require("./ASParameter");
class ASOutput {
    constructor() {
        // private schema: ASConfigObject;
        this.parameters = [];
        // public getSchema = () => {
        //   return this.schema;
        // };
        // public setSchema = (schema: ASConfigObject) => {
        //   this.schema = schema;
        // };
        this.getParameters = () => {
            return this.parameters;
        };
        this.setParameters = (parameters) => {
            this.parameters = parameters;
        };
        this.addOutputParameter = (name, inputType, value, type
        // required?: boolean
        ) => {
            const param = new ASParameter_1.ASParameter();
            param.setName(name);
            param.setIn(inputType);
            param.setValue(value);
            if (type)
                param.setType(type);
            // if (required) {
            //   param.setRequired(required);
            // }
            this.parameters.push(param);
            return param;
        };
    }
}
exports.ASOutput = ASOutput;
