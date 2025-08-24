"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASScreenComponent = void 0;
const ASObject_1 = require("./ASObject");
const ASWidgetList_1 = require("./ASWidgetList");
class ASScreenComponent extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.dataMapping = {};
        this.widgetList = new ASWidgetList_1.ASWidgetList();
        this.getWidgetList = () => {
            return this.widgetList;
        };
        this.addDataMap = (key, value) => {
            this.dataMapping[key] = value;
        };
        this.addDataMapList = (map) => {
            for (const key in map) {
                if (map.hasOwnProperty(key)) {
                    const value = map[key];
                    this.dataMapping[key] = value;
                }
            }
        };
        this.getDataMapping = () => {
            return this.dataMapping;
        };
        this.setDataMapping = (dataMap) => {
            this.dataMapping = dataMap;
        };
    }
}
exports.ASScreenComponent = ASScreenComponent;
