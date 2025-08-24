"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASAppImage = void 0;
const ASObject_1 = require("./ASObject");
class ASAppImage extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.setImageUrl = (imageUrl) => {
            this.imageUrl = imageUrl;
        };
        this.getImageUrl = () => {
            return this.imageUrl;
        };
        this.setOrder = (order) => {
            this.order = order;
        };
        this.getOrder = () => {
            return this.order;
        };
    }
}
exports.ASAppImage = ASAppImage;
