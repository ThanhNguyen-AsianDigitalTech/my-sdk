"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASUserJourneyNode = void 0;
const ASObject_1 = require("./ASObject");
class ASUserJourneyNode extends ASObject_1.ASObject {
    constructor(asUserJourneyNode) {
        super();
        this.invokedBy = [];
        const { name, type, id, invokedBy } = asUserJourneyNode || {};
        this.name = name || '';
        this.type = type || '';
        this.id = id || '';
        this.invokedBy = invokedBy || [];
    }
}
exports.ASUserJourneyNode = ASUserJourneyNode;
