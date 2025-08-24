"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASAppManager = void 0;
class ASAppManager {
    constructor() {
        this.setCurrentApp = (app) => {
            this.currentApp = app;
        };
        this.getCurrentApp = () => {
            return this.currentApp;
        };
    }
}
exports.ASAppManager = ASAppManager;
