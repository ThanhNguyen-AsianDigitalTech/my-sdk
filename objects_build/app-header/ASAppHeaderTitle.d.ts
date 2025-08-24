import { ASConfigObject } from "../ASConfigObject";
import { ASObjectList } from "../ASObjectList";
import { ASProperty } from "../ASProperty";
import { ASAppHeaderTitleAlignment } from "../main/types";
export declare class ASAppHeaderTitle {
    private title;
    private alignment;
    private properties;
    setTitle(title: string): void;
    getTitle(): string;
    setAlignment(alignment: ASAppHeaderTitleAlignment): void;
    getAlignment(): ASAppHeaderTitleAlignment;
    setProperty(name: string, value: string | number | boolean | ASConfigObject | any[]): void;
    getProperties(): ASObjectList<ASProperty>;
    getStyleProperties: (withNullValues?: boolean) => ASConfigObject;
}
