import { ASObject } from "./ASObject";
import { ASThemeColor } from "./ASThemeColor";
import { ASThemeTypography } from "./ASThemeTypography";
import { ERROR_MESSAGES, Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";
import { ASUtils } from "./main/ASUtils";

export class ASTheme extends ASObject {
  private colors: ASThemeColor[] = [];
  private typography: ASThemeTypography;

  public setColor = (
    term: string,
    lightThemeColor: string,
    darkThemeColor: string
  ) => {
    try {
      const findColor = this.colors.find((obj) => obj.getTerm() === term);

      if (findColor) {
        findColor.setLightThemeColor(lightThemeColor);
        findColor.setDarkThemeColor(darkThemeColor);
      } else {
        throw new Error(ERROR_MESSAGES.CLR_OBJ_NT_FND);
      }
    } catch (err) {
      throw throwError(err, Error_Name.SET_CLR_ERR);
    }
  };

  public addColor = (
    term: string,
    lightThemeColor: string,
    darkThemeColor?: string
  ) => {
    try {
      if (!term) {
        throw new Error(ERROR_MESSAGES.EMPTY_COLOR_TRM_VIOLATION);
      }

      if (ASUtils.SPECIAL_CHAR_WITH_SPACE_PATTERN.test(term)) {
        throw new Error(ERROR_MESSAGES.TRM_SPCES_SPC_CHARACTER_VIOLATION);
      }

      if (this.colors.some((obj) => obj.getTerm() === term)) {
        throw new Error(ERROR_MESSAGES.CLR_TRM_ALREADY_EXISTS);
      }

      const themeColor = new ASThemeColor(
        term,
        lightThemeColor,
        darkThemeColor
      );
      this.colors.push(themeColor);

      return themeColor;
    } catch (err) {
      throw throwError(err, Error_Name.ADD_CLR_ERR);
    }
  };

  public removeColor = (term: string) => {
    try {
      const themeColor = this.colors.find((color) => color.getTerm() === term);

      if (themeColor) {
        if (themeColor.getIsSystemColor()) {
          throw new Error(
            ERROR_MESSAGES.SYSTEM_COLOR_CODE.replace("${colorTheme}", term)
          );
        } else {
          this.colors = this.colors.filter(
            (colors) => colors.getTerm() !== term
          );
        }
      } else {
        throw new Error(ERROR_MESSAGES.INVALID_COLOR_TERM);
      }
    } catch (err) {
      throwError(err, Error_Name.RMV_CLR_ERR);
    }
  };

  public getColors = (): ASThemeColor[] => {
    return this.colors;
  };

  public getTypography = (): ASThemeTypography => {
    return this.typography;
  };

  public setTypography = (typography: ASThemeTypography) => {
    this.typography = typography;
  };
}
