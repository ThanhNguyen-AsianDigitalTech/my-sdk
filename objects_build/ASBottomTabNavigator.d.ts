import { ASConfigObject } from "./ASConfigObject";
import { ASObject } from "./ASObject";
import { ASObjectList } from "./ASObjectList";
import { ASProperty } from "./ASProperty";
export declare class ASBottomTabNavigator extends ASObject {
    private properties;
    private tabs;
    private template;
    setProperty(name: string, value: string | number | boolean | ASConfigObject | any[]): void;
    addTabs: (screenName: string) => void;
    getTabs: () => ASObjectList<string>;
    getAllProperties: () => ASObjectList<ASProperty>;
    getStyleProperties: (withNullValues?: boolean) => ASConfigObject;
    getProperties: (withNullValues?: boolean) => ASConfigObject;
    getTemplate: () => string;
    setTemplate: (template: string) => void;
    switchTemplate: (template: string) => void;
}
