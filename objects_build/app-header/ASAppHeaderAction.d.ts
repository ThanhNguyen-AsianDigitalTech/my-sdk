import { ASEvent } from "../ASEvent";
import { ASObject } from "../ASObject";
import { ASAppHeaderActionAlignments, ASEventHandlerTypes, EventTypes } from "../main/types";
import { ASAppHeader } from "./ASAppHeader";
export declare class ASAppHeaderAction extends ASObject {
    private icon;
    private size;
    private color;
    private events;
    private alignment;
    private parentRef;
    constructor();
    setIcon(icon: string): void;
    getIcon(): string;
    setSize(size: number): void;
    getSize(): number;
    setColor(color: string): void;
    getColor(): string;
    setAlignment(alignment: ASAppHeaderActionAlignments): void;
    getAlignment(): ASAppHeaderActionAlignments;
    setEvent: (eventType: EventTypes, handlerType: ASEventHandlerTypes, handler: string) => ASEvent;
    getEvents(): ASEvent[];
    uploadIcon(file: File): Promise<void>;
    setParentRef(ref: ASAppHeader): void;
    save(): Promise<void>;
}
