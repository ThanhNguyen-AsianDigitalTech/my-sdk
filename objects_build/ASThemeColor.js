"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASThemeColor = void 0;
class ASThemeColor {
    constructor(term, lightThemeColor, darkThemeColor) {
        this.getLightThemeColor = () => {
            return this.lightThemeColor;
        };
        this.setLightThemeColor = (color) => {
            this.lightThemeColor = color;
        };
        this.getDarkThemeColor = () => {
            return this.darkThemeColor;
        };
        this.setDarkThemeColor = (color) => {
            this.darkThemeColor = color;
        };
        this.getTerm = () => {
            return this.term;
        };
        this.setIsSystemColor = (isSystem) => {
            this.isSystemColor = isSystem;
        };
        this.getIsSystemColor = () => {
            return this.isSystemColor;
        };
        this.term = term;
        this.lightThemeColor = lightThemeColor;
        if (darkThemeColor) {
            this.darkThemeColor = darkThemeColor;
        }
    }
}
exports.ASThemeColor = ASThemeColor;
