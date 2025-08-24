import { ASObjectList } from "../ASObjectList";
import { ASTheme } from "../ASTheme";
import { ASThemeTypography } from "../ASThemeTypography";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { Error_Name } from "../error-handler/ErrorConstants";
import { throwError } from "../error-handler/ErrorHandler";

class ASThemeLibrary extends ASObjectList<ASTheme>{
  private static instance: ASThemeLibrary;

  public static getInstance(): ASThemeLibrary {
    if (!ASThemeLibrary.instance) {
      ASThemeLibrary.instance = new ASThemeLibrary();
    }
    return ASThemeLibrary.instance;
  }

  // public getThemes = (): ASTheme[] => {
  //   return this.themes;
  // };

  // public getThemeByName = (name: string): ASTheme => {
  //   const theme = this.themes.find((thm) => thm.getName() === name);

  //   if (!theme) {
  //     throw new Error(ERROR_MESSAGES.THM_NT_FND);
  //   }

  //   return theme;
  // };

  public fetchThemeData = async (sort?:string) => {
    try {
      const client = await AppStudioSDK.getApiClient();
      const themeIdRes = await client.callApi("GET", `/themes?sort=${sort}`);
      const themeIdList = themeIdRes?.data?.data;
      if (themeIdList?.length > 0) {
        for (const thm of themeIdList) {
          const { data } = await client.callApi("GET", `/themes/${thm?.id}`);
          const themeData = data?.data;
          const colorArr = themeData.colors;
          const typographyObj = themeData.typography;

          const themeInstance = new ASTheme();
          themeInstance.setName(themeData?.name);
          themeInstance.setId(themeData?.id);

          for (const color of colorArr) {
            const themeColorInstance = themeInstance.addColor(
              color.term,
              color.lightThemeColor,
              color.darkThemeColor
            );

            themeColorInstance.setIsSystemColor(color?.isSystemColor);
          }

          const typographyInstance = new ASThemeTypography();
          typographyInstance.setPrimaryFont(typographyObj.primaryFont);
          typographyInstance.setSecondaryFont(typographyObj.secondaryFont);

          for (const textStyle of typographyObj.textStyles) {
            typographyInstance.addTextStyle(
              textStyle.name,
              textStyle.description,
              textStyle.fontSize,
              textStyle.letterSpacing,
              textStyle.italic,
              textStyle.underline,
              textStyle.fontWeight,
              textStyle.color,
              textStyle.fontFamily
            );
          }

          themeInstance.setTypography(typographyInstance);
          this.addItem(themeInstance);
        }
      }
    } catch (err) {
      throwError(err, Error_Name.THM_FTCH_ERR);
    }
  };
}

export default ASThemeLibrary.getInstance();
