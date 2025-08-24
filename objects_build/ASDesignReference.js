"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASDesignReference = void 0;
class ASDesignReference {
    constructor() {
        this.setReference = (reference) => {
            this.reference = reference;
        };
        this.getReference = () => {
            return this.reference;
        };
    }
}
exports.ASDesignReference = ASDesignReference;
