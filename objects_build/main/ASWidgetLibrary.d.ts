import { ASWidget } from "../ASWidget";
import { ASProperty } from "../ASProperty";
export declare class ASWidgetLibrary {
    private static _instance;
    widgets: ASWidget[];
    categories: string[];
    static getInstance(): ASWidgetLibrary;
    getWidgets: (category?: string, userWidgets?: boolean) => Promise<ASWidget[] | undefined>;
    getCategories: () => string[];
    getWidgetByType: (type: string) => ASWidget;
    private findWidget;
    cloneBaseWidget: (widgetType: string) => Promise<ASWidget>;
    getWidgetPropertiesByType: (type: string) => ASProperty[];
}
declare const _default: ASWidgetLibrary;
export default _default;
