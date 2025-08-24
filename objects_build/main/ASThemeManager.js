"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASThemeManager = void 0;
// Define the ASThemeManager class
class ASThemeManager {
    /**
     * Sets the selected theme.
     * @param theme - The theme to be set.
     */
    setTheme(theme) {
        // Assign the provided theme to the selectedTheme variable
        this.selectedTheme = theme;
    }
    /**
     * Gets the selected theme.
     * @returns The current selected theme.
     */
    getTheme() {
        // Return the selected theme
        return this.selectedTheme;
    }
}
exports.ASThemeManager = ASThemeManager;
