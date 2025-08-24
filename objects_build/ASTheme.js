"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASTheme = void 0;
const ASObject_1 = require("./ASObject");
const ASThemeColor_1 = require("./ASThemeColor");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
const ASUtils_1 = require("./main/ASUtils");
class ASTheme extends ASObject_1.ASObject {
    constructor() {
        super(...arguments);
        this.colors = [];
        this.setColor = (term, lightThemeColor, darkThemeColor) => {
            try {
                const findColor = this.colors.find((obj) => obj.getTerm() === term);
                if (findColor) {
                    findColor.setLightThemeColor(lightThemeColor);
                    findColor.setDarkThemeColor(darkThemeColor);
                }
                else {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.CLR_OBJ_NT_FND);
                }
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.SET_CLR_ERR);
            }
        };
        this.addColor = (term, lightThemeColor, darkThemeColor) => {
            try {
                if (!term) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.EMPTY_COLOR_TRM_VIOLATION);
                }
                if (ASUtils_1.ASUtils.SPECIAL_CHAR_WITH_SPACE_PATTERN.test(term)) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.TRM_SPCES_SPC_CHARACTER_VIOLATION);
                }
                if (this.colors.some((obj) => obj.getTerm() === term)) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.CLR_TRM_ALREADY_EXISTS);
                }
                const themeColor = new ASThemeColor_1.ASThemeColor(term, lightThemeColor, darkThemeColor);
                this.colors.push(themeColor);
                return themeColor;
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.ADD_CLR_ERR);
            }
        };
        this.removeColor = (term) => {
            try {
                const themeColor = this.colors.find((color) => color.getTerm() === term);
                if (themeColor) {
                    if (themeColor.getIsSystemColor()) {
                        throw new Error(ErrorConstants_1.ERROR_MESSAGES.SYSTEM_COLOR_CODE.replace("${colorTheme}", term));
                    }
                    else {
                        this.colors = this.colors.filter((colors) => colors.getTerm() !== term);
                    }
                }
                else {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.INVALID_COLOR_TERM);
                }
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.RMV_CLR_ERR);
            }
        };
        this.getColors = () => {
            return this.colors;
        };
        this.getTypography = () => {
            return this.typography;
        };
        this.setTypography = (typography) => {
            this.typography = typography;
        };
    }
}
exports.ASTheme = ASTheme;
