"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASApi = void 0;
class ASApi {
    constructor() {
        this.responses = [];
        this.setId = (id) => {
            this.id = id;
        };
        this.getId = () => {
            return this.id;
        };
        this.setDescription = (description) => {
            this.description = description;
        };
        this.getDescription = () => {
            return this.description;
        };
        this.setOperationId = (operationId) => {
            this.operationId = operationId;
        };
        this.getOperationId = () => {
            return this.operationId;
        };
        this.setMethod = (method) => {
            this.method = method;
        };
        this.getMethod = () => {
            return this.method;
        };
        this.setEndpoint = (endpoint) => {
            this.endpoint = endpoint;
        };
        this.getEndpoint = () => {
            return this.endpoint;
        };
        this.setRequestBody = (requestBody) => {
            this.requestBody = requestBody;
        };
        this.getRequestBody = () => {
            return this.requestBody;
        };
        this.setResponses = (response) => {
            this.responses.push(response);
        };
        this.getResponses = () => {
            return this.responses;
        };
        this.setTag = (tag) => {
            this.tag = tag;
        };
        this.getTag = () => {
            return this.tag;
        };
        this.setAlias = (alias) => {
            this.alias = alias;
        };
        this.getAlias = () => {
            return this.alias;
        };
        this.setParent = (service) => {
            this.parent = service;
        };
        this.getParent = () => {
            return this.parent;
        };
        this.getIsBaseUrlRequired = () => {
            return this.isBaseUrlRequired;
        };
        this.setIsBaseUrlRequired = (baseUrlRequired) => {
            this.isBaseUrlRequired = baseUrlRequired;
        };
    }
}
exports.ASApi = ASApi;
