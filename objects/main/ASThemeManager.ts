// Import the ASTheme class
import { ASTheme } from "../ASTheme";

// Define the ASThemeManager class
export class ASThemeManager {
  // Declare a private variable to hold the selected theme
  private selectedTheme: ASTheme;

  /**
   * Sets the selected theme.
   * @param theme - The theme to be set.
   */
  public setTheme(theme: ASTheme): void {
    // Assign the provided theme to the selectedTheme variable
    this.selectedTheme = theme;
  }

  /**
   * Gets the selected theme.
   * @returns The current selected theme.
   */
  public getTheme(): ASTheme {
    // Return the selected theme
    return this.selectedTheme;
  }
}
