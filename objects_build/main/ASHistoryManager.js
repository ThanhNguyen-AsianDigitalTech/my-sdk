"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASHistoryManager = void 0;
class ASHistoryManager {
    constructor() {
        this.snapshots = {};
        //   constructor(instance: ASConfigObject) {
        //     this.snapshots = instance;
        //   }
        this.getClassName = (instanceObj) => {
            return instanceObj.constructor.name;
        };
        this.addSnapshot = (type, instanceObj, alias = "") => {
            const clone = JSON.stringify(instanceObj);
            const cloneJsonParse = JSON.parse(clone);
            this.snapshots[type ? type : alias] = cloneJsonParse;
        };
        this.getSnapshots = () => {
            return this.snapshots;
        };
    }
}
exports.ASHistoryManager = ASHistoryManager;
