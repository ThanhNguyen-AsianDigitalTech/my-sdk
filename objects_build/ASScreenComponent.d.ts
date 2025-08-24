import { ASConfigObject } from "./ASConfigObject";
import { ASObject } from "./ASObject";
import { ASWidgetList } from "./ASWidgetList";
export declare class ASScreenComponent extends ASObject {
    private dataMapping;
    private widgetList;
    getWidgetList: () => ASWidgetList;
    addDataMap: (key: string, value: string) => void;
    addDataMapList: (map: ASConfigObject) => void;
    getDataMapping: () => ASConfigObject;
    setDataMapping: (dataMap: ASConfigObject) => void;
}
