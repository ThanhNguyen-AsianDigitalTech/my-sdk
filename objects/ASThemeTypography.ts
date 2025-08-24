import { ASTextStyle } from "./ASTextStyle";
import { ERROR_MESSAGES, Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";

export class ASThemeTypography {
  private primaryFont: string;
  private secondaryFont: string;
  private textStyles: ASTextStyle[] = [];

  public getPrimaryFont = (): string => {
    return this.primaryFont;
  };

  public getSecondaryFont = (): string => {
    return this.secondaryFont;
  };

  public setPrimaryFont = (font: string) => {
    this.primaryFont = font;
  }

  public setSecondaryFont = (font: string) => {
    this.secondaryFont = font;
  }

  public getTextStyles = (): ASTextStyle[] => {
    return this.textStyles;
  };

  public addTextStyle = (
    name: string,
    description: string,
    fontSize: number,
    letterSpacing: number,
    italic: boolean,
    underline: boolean,
    fontWeight: string,
    color: string,
    fontFamily: string
  ) => {
    try {
      if (this.textStyles.some((text) => text.getName() === name)) {
        throw new Error(ERROR_MESSAGES.TYPO_NAME_EXISTS);
      }

      const textStyle = new ASTextStyle(
        name,
        description,
        fontSize,
        letterSpacing,
        italic,
        underline,
        fontWeight,
        color,
        fontFamily
      );

      this.textStyles.push(textStyle);
      return textStyle;
    } catch (e) {
      throwError(e, Error_Name.ADD_TYPO_ERR);
    }
  };
}
