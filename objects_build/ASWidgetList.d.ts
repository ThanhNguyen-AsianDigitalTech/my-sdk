import { ASObjectList } from "./ASObjectList";
import { ASWidget } from "./";
export declare class ASWidgetList extends ASObjectList<ASWidget> {
    getRootContainer: () => ASWidget;
    isFormWidgetExist: () => ASWidget | undefined;
    private checkFormWidgetExist;
    getEventsArray: (widgets: ASWidget[]) => ASWidget[];
    getPayload: (widgetTree?: ASWidget[]) => any;
    delete: (id: string) => Promise<boolean>;
}
