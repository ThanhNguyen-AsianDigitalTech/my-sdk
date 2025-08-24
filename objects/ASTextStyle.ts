import { ASObject } from "./ASObject";

export class ASTextStyle extends ASObject {
  private fontSize: number;
  private letterSpacing: number;
  private italic: boolean;
  private underline: boolean;
  private fontWeight: string;
  private color: string;
  private fontFamily: string;

  constructor(
    name: string,
    description: string,
    fontSize: number,
    letterSpacing: number,
    italic: boolean,
    underline: boolean,
    fontWeight: string,
    color: string,
    fontFamily: string
  ) {
    super();
    this.name = name;
    this.description = description;
    this.fontSize = fontSize;
    this.letterSpacing = letterSpacing;
    this.italic = italic;
    this.underline = underline;
    this.fontWeight = fontWeight;
    this.color = color;
    this.fontFamily = fontFamily;
  }

  public getFontSize = (): number => {
    return this.fontSize;
  };

  public setFontSize = (fontSize: number) => {
    this.fontSize = fontSize;
  };

  public getLetterSpacing = (): number => {
    return this.letterSpacing;
  };

  public setLetterSpacing = (letterSpacing: number) => {
    this.letterSpacing = letterSpacing;
  };

  public getItalic = (): boolean => {
    return this.italic;
  };

  public setItalic = (italic: boolean) => {
    this.italic = italic;
  };

  public getUnderline = (): boolean => {
    return this.underline;
  };

  public setUnderline = (underline: boolean) => {
    this.underline = underline;
  };

  public getFontWeight = (): string => {
    return this.fontWeight;
  };

  public setFontWeight = (fontWeight: string) => {
    this.fontWeight = fontWeight;
  };

  public getColor = (): string => {
    return this.color;
  };

  public setColor = (color: string) => {
    this.color = color;
  };

  public getFontFamily = (): string => {
    return this.fontFamily;
  };

  public setFontFamily = (fontFamily: string) => {
    this.fontFamily = fontFamily;
  };
}
