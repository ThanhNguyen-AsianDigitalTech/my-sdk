import { ASScreen } from "./ASScreen";
import { ASWidget } from "./ASWidget";
export declare class ASWidgetFactory {
    static createFromJson(json: any, screenRef: ASScreen, summary?: boolean): Promise<ASWidget>;
    private static createEvents;
    private static addMissingProperties;
}
