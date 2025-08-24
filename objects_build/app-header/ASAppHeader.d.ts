import { ASConfigObject } from "../ASConfigObject";
import { ASObject } from "../ASObject";
import { ASObjectList } from "../ASObjectList";
import { ASProperty } from "../ASProperty";
import { ASAppHeaderActionAlignments, ASAppHeaderTitleAlignment } from "../main/types";
import { ASAppHeaderAction } from "./ASAppHeaderAction";
import { ASAppHeaderBackButton } from "./ASAppHeaderBackButton";
import { ASAppHeaderTitle } from "./ASAppHeaderTitle";
export declare class ASAppHeader extends ASObject {
    private isEnabled;
    private properties;
    private backButton;
    private actions;
    private template;
    private title;
    private isDefault;
    setIsEnabled(enabled: boolean): void;
    getIsEnabled(): boolean;
    setProperty(name: string, value: string | number | boolean | ASConfigObject | any[]): void;
    getProperties(): ASObjectList<ASProperty>;
    getBackButton(): ASAppHeaderBackButton;
    getActions(): ASObjectList<ASAppHeaderAction>;
    addAction(alignment: ASAppHeaderActionAlignments, icon: string | File, size?: number, color?: string): Promise<ASAppHeaderAction | undefined>;
    removeAction(id: string): void;
    getTemplate(): string;
    setTemplate(template: string): void;
    getHeaderTitle(): ASAppHeaderTitle;
    setHeaderTitle(title: string, alignment?: ASAppHeaderTitleAlignment): void;
    setIsDefault(isDefault: boolean): void;
    getIsDefault(): boolean;
    getStyleProperties: (withNullValues?: boolean) => ASConfigObject;
    save(): Promise<void>;
    getPayload(): {
        id: string;
        properties: ASProperty[];
        backButton: {
            isEnabled: boolean;
            icon: string;
            color: string;
            size: number;
            isLargerBackButton: boolean;
        };
        actions: {
            id: string;
            icon: string;
            size: number;
            color: string;
            alignment: ASAppHeaderActionAlignments;
            events: {
                id: string;
                event: "onPress" | "onLoad" | "onFocus" | "onSuccess" | "onError" | "onClose" | "onChange";
                eventHandlerType: "BRANCH" | "WORKFLOW" | "SCREEN" | "NOTIFICATION" | "SUBMIT" | "POPUP" | "VARIABLE";
                eventHandler: string;
                dataMapping: ASConfigObject;
                errorMessage: ASConfigObject;
            }[];
        }[];
        template: string;
        headerTitle: {
            title: string;
            alignment: ASAppHeaderTitleAlignment;
            properties: ASProperty[];
        };
        isDefault: boolean;
    };
}
