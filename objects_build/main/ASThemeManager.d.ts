import { ASTheme } from "../ASTheme";
export declare class ASThemeManager {
    private selectedTheme;
    /**
     * Sets the selected theme.
     * @param theme - The theme to be set.
     */
    setTheme(theme: ASTheme): void;
    /**
     * Gets the selected theme.
     * @returns The current selected theme.
     */
    getTheme(): ASTheme;
}
