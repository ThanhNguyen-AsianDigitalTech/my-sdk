export declare class ASThemeColor {
    private term;
    private lightThemeColor;
    private darkThemeColor;
    private isSystemColor;
    constructor(term: string, lightThemeColor: string, darkThemeColor?: string);
    getLightThemeColor: () => string;
    setLightThemeColor: (color: string) => void;
    getDarkThemeColor: () => string;
    setDarkThemeColor: (color: string) => void;
    getTerm: () => string;
    setIsSystemColor: (isSystem: boolean) => void;
    getIsSystemColor: () => boolean;
}
