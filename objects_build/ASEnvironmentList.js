"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASEnvironmentList = void 0;
const ASEnvironment_1 = require("./ASEnvironment");
const ASObjectList_1 = require("./ASObjectList");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
require("./extentions/ArrayExtentions");
class ASEnvironmentList extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.getEnvironmentTypes = () => {
            const envTypes = [];
            this.getItems().forEach((environment) => {
                if (!envTypes.includes(environment.getEnvironmentType())) {
                    envTypes.push(environment.getEnvironmentType());
                }
            });
            return envTypes;
        };
        this.getEnvironmentByType = (envType) => {
            try {
                // const environment = this.filterItems("environmentType", envType);
                const environment = this.getItems().filter((item) => item.getEnvironmentType() === envType);
                if (environment.isEmpty()) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.ENV_DT_NT_FND.replace("${env}", envType));
                }
                else {
                    return environment;
                }
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.GET_ENV_BY_TYPE);
            }
        };
        this.getAttributeByEnvironment = (envType, attribute) => {
            try {
                const envAttribute = this.getItems().find((environment) => environment.getEnvironmentType() === envType &&
                    environment.getAttribute() === attribute);
                if (!envAttribute) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.ENV_ATTR_NT_FND);
                }
                else {
                    return envAttribute;
                }
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.GET_ATTR_BY_ENV);
            }
        };
        this.addEnvironment = (environmentType, attribute, value) => {
            const env = new ASEnvironment_1.ASEnvironment();
            env.setEnvironmentType(environmentType);
            env.setAttribute(attribute);
            env.setValue(value);
            this.addItem(env);
            return env;
        };
    }
}
exports.ASEnvironmentList = ASEnvironmentList;
