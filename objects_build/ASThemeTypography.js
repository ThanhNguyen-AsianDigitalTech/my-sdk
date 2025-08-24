"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASThemeTypography = void 0;
const ASTextStyle_1 = require("./ASTextStyle");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
class ASThemeTypography {
    constructor() {
        this.textStyles = [];
        this.getPrimaryFont = () => {
            return this.primaryFont;
        };
        this.getSecondaryFont = () => {
            return this.secondaryFont;
        };
        this.setPrimaryFont = (font) => {
            this.primaryFont = font;
        };
        this.setSecondaryFont = (font) => {
            this.secondaryFont = font;
        };
        this.getTextStyles = () => {
            return this.textStyles;
        };
        this.addTextStyle = (name, description, fontSize, letterSpacing, italic, underline, fontWeight, color, fontFamily) => {
            try {
                if (this.textStyles.some((text) => text.getName() === name)) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.TYPO_NAME_EXISTS);
                }
                const textStyle = new ASTextStyle_1.ASTextStyle(name, description, fontSize, letterSpacing, italic, underline, fontWeight, color, fontFamily);
                this.textStyles.push(textStyle);
                return textStyle;
            }
            catch (e) {
                (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.ADD_TYPO_ERR);
            }
        };
    }
}
exports.ASThemeTypography = ASThemeTypography;
