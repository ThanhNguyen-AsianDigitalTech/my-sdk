import { ASObject } from "./ASObject";
export declare class ASTextStyle extends ASObject {
    private fontSize;
    private letterSpacing;
    private italic;
    private underline;
    private fontWeight;
    private color;
    private fontFamily;
    constructor(name: string, description: string, fontSize: number, letterSpacing: number, italic: boolean, underline: boolean, fontWeight: string, color: string, fontFamily: string);
    getFontSize: () => number;
    setFontSize: (fontSize: number) => void;
    getLetterSpacing: () => number;
    setLetterSpacing: (letterSpacing: number) => void;
    getItalic: () => boolean;
    setItalic: (italic: boolean) => void;
    getUnderline: () => boolean;
    setUnderline: (underline: boolean) => void;
    getFontWeight: () => string;
    setFontWeight: (fontWeight: string) => void;
    getColor: () => string;
    setColor: (color: string) => void;
    getFontFamily: () => string;
    setFontFamily: (fontFamily: string) => void;
}
