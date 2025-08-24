import { ASTextStyle } from "./ASTextStyle";
export declare class ASThemeTypography {
    private primaryFont;
    private secondaryFont;
    private textStyles;
    getPrimaryFont: () => string;
    getSecondaryFont: () => string;
    setPrimaryFont: (font: string) => void;
    setSecondaryFont: (font: string) => void;
    getTextStyles: () => ASTextStyle[];
    addTextStyle: (name: string, description: string, fontSize: number, letterSpacing: number, italic: boolean, underline: boolean, fontWeight: string, color: string, fontFamily: string) => ASTextStyle | undefined;
}
