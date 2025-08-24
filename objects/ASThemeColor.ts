export class ASThemeColor {
  private term: string;
  private lightThemeColor: string;
  private darkThemeColor: string;
  private isSystemColor: boolean;

  constructor(term: string, lightThemeColor: string, darkThemeColor?: string) {
    this.term = term;
    this.lightThemeColor = lightThemeColor;

    if (darkThemeColor) {
      this.darkThemeColor = darkThemeColor;
    }
  }

  public getLightThemeColor = (): string => {
    return this.lightThemeColor;
  };

  public setLightThemeColor = (color: string) => {
    this.lightThemeColor = color
  }

  public getDarkThemeColor = (): string => {
    return this.darkThemeColor;
  };

  public setDarkThemeColor = (color: string) => {
    this.darkThemeColor = color
  }

  public getTerm = (): string => {
    return this.term;
  };

  public setIsSystemColor = (isSystem: boolean) => {
    this.isSystemColor = isSystem;
  }

  public getIsSystemColor = () => {
    return this.isSystemColor
  }
}
