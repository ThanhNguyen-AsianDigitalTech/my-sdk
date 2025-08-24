"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASTextStyle = void 0;
const ASObject_1 = require("./ASObject");
class ASTextStyle extends ASObject_1.ASObject {
    constructor(name, description, fontSize, letterSpacing, italic, underline, fontWeight, color, fontFamily) {
        super();
        this.getFontSize = () => {
            return this.fontSize;
        };
        this.setFontSize = (fontSize) => {
            this.fontSize = fontSize;
        };
        this.getLetterSpacing = () => {
            return this.letterSpacing;
        };
        this.setLetterSpacing = (letterSpacing) => {
            this.letterSpacing = letterSpacing;
        };
        this.getItalic = () => {
            return this.italic;
        };
        this.setItalic = (italic) => {
            this.italic = italic;
        };
        this.getUnderline = () => {
            return this.underline;
        };
        this.setUnderline = (underline) => {
            this.underline = underline;
        };
        this.getFontWeight = () => {
            return this.fontWeight;
        };
        this.setFontWeight = (fontWeight) => {
            this.fontWeight = fontWeight;
        };
        this.getColor = () => {
            return this.color;
        };
        this.setColor = (color) => {
            this.color = color;
        };
        this.getFontFamily = () => {
            return this.fontFamily;
        };
        this.setFontFamily = (fontFamily) => {
            this.fontFamily = fontFamily;
        };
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
}
exports.ASTextStyle = ASTextStyle;
