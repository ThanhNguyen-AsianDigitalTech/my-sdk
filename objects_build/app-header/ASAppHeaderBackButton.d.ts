import { ASAppHeader } from "./ASAppHeader";
export declare class ASAppHeaderBackButton {
    private isEnabled;
    private icon;
    private color;
    private size;
    private isLargerBackButton;
    private parentRef;
    constructor(parentRef: ASAppHeader);
    getIsEnabled(): boolean;
    setIsEnabled(enabled: boolean): void;
    setIcon(icon: string): void;
    getIcon(): string;
    uploadIcon(file: File): Promise<void>;
    setColor(color: string): void;
    getColor(): string;
    setSize(size: number): void;
    getSize(): number;
    setIsLargerBackButton(largerBackButton: boolean): void;
    getIsLargerBackButton(): boolean;
    save(): Promise<void>;
}
