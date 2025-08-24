"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.throwError = void 0;
const axios_1 = __importDefault(require("axios"));
const SDKError_1 = require("./SDKError");
const ErrorConstants_1 = require("./ErrorConstants");
const throwError = (error, errorName) => {
    if (axios_1.default.isAxiosError(error)) {
        if (error.response) {
            throw new SDKError_1.SDKError(errorName, error.response.data.message);
        }
        else if (error.request) {
            throw new SDKError_1.SDKError(errorName, ErrorConstants_1.ERROR_MESSAGES.UNKNOWN_ERROR);
        }
    }
    throw new SDKError_1.SDKError(errorName, error.message, error);
};
exports.throwError = throwError;
