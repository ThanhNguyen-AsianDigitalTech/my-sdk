"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASService = void 0;
const ASObject_1 = require("../ASObject");
const ASApi_1 = require("./ASApi");
class ASService extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.apis = [];
        this.setName = (name) => {
            this.serviceName = name;
            this.name = name;
        };
        this.addApi = (endpoint, method) => {
            const api = new ASApi_1.ASApi();
            api.setEndpoint(endpoint);
            api.setMethod(method);
            this.apis.push(api);
            return api;
        };
        this.getBaseUrl = () => {
            return this.baseUrl;
        };
        this.setBaseUrl = (baseUrl) => {
            this.baseUrl = baseUrl;
        };
        this.setApis = (api) => {
            this.apis = api;
        };
        this.getApis = () => {
            return this.apis;
        };
    }
    loadOpenApiDoc(url) {
        console.log("url >> ", url);
    }
}
exports.ASService = ASService;
