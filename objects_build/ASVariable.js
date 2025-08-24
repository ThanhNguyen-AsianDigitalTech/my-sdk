"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASVariable = void 0;
const ASObject_1 = require("./ASObject");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
class ASVariable extends ASObject_1.ASObject {
    constructor(name, dataType, description) {
        super();
        this.setDataType = (dataType) => {
            this.dataType = dataType;
        };
        this.getDataType = () => {
            return this.dataType;
        };
        this.setDefaultValue = (defaultValue) => {
            this.defaultValue = defaultValue;
        };
        this.getDefaultValue = () => {
            return this.defaultValue;
        };
        this.setName(name);
        this.setDataType(dataType);
        if (description)
            this.setDescription(description);
    }
    getPayload() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            dataType: this.dataType,
            defaultValue: this.defaultValue,
            lastUpdatedTime: this.lastUpdatedTime,
            createdAt: this.lastSavedTime,
        };
    }
    save() {
        return __awaiter(this, void 0, void 0, function* () {
            const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
            const payload = this.getPayload();
            try {
                yield client.callApi("PUT", `/variables/${this.getId()}`, payload);
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SAVE_VAR_ERR);
            }
        });
    }
}
exports.ASVariable = ASVariable;
