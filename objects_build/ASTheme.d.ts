import { ASObject } from "./ASObject";
import { ASThemeColor } from "./ASThemeColor";
import { ASThemeTypography } from "./ASThemeTypography";
export declare class ASTheme extends ASObject {
    private colors;
    private typography;
    setColor: (term: string, lightThemeColor: string, darkThemeColor: string) => void;
    addColor: (term: string, lightThemeColor: string, darkThemeColor?: string) => ASThemeColor;
    removeColor: (term: string) => void;
    getColors: () => ASThemeColor[];
    getTypography: () => ASThemeTypography;
    setTypography: (typography: ASThemeTypography) => void;
}
