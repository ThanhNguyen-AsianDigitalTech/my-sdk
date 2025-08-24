"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASFirebaseConfig = void 0;
class ASFirebaseConfig {
    constructor(service) {
        this.getGoogleService = () => {
            return this.googleService;
        };
        this.setGoogleService = (service) => {
            this.googleService = service;
        };
        if (service) {
            this.googleService = service;
        }
    }
}
exports.ASFirebaseConfig = ASFirebaseConfig;
