"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const ASObjectList_1 = require("../ASObjectList");
const ASTheme_1 = require("../ASTheme");
const ASThemeTypography_1 = require("../ASThemeTypography");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
class ASThemeLibrary extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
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
        this.fetchThemeData = (sort) => __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const themeIdRes = yield client.callApi("GET", `/themes?sort=${sort}`);
                const themeIdList = (_a = themeIdRes === null || themeIdRes === void 0 ? void 0 : themeIdRes.data) === null || _a === void 0 ? void 0 : _a.data;
                if ((themeIdList === null || themeIdList === void 0 ? void 0 : themeIdList.length) > 0) {
                    for (const thm of themeIdList) {
                        const { data } = yield client.callApi("GET", `/themes/${thm === null || thm === void 0 ? void 0 : thm.id}`);
                        const themeData = data === null || data === void 0 ? void 0 : data.data;
                        const colorArr = themeData.colors;
                        const typographyObj = themeData.typography;
                        const themeInstance = new ASTheme_1.ASTheme();
                        themeInstance.setName(themeData === null || themeData === void 0 ? void 0 : themeData.name);
                        themeInstance.setId(themeData === null || themeData === void 0 ? void 0 : themeData.id);
                        for (const color of colorArr) {
                            const themeColorInstance = themeInstance.addColor(color.term, color.lightThemeColor, color.darkThemeColor);
                            themeColorInstance.setIsSystemColor(color === null || color === void 0 ? void 0 : color.isSystemColor);
                        }
                        const typographyInstance = new ASThemeTypography_1.ASThemeTypography();
                        typographyInstance.setPrimaryFont(typographyObj.primaryFont);
                        typographyInstance.setSecondaryFont(typographyObj.secondaryFont);
                        for (const textStyle of typographyObj.textStyles) {
                            typographyInstance.addTextStyle(textStyle.name, textStyle.description, textStyle.fontSize, textStyle.letterSpacing, textStyle.italic, textStyle.underline, textStyle.fontWeight, textStyle.color, textStyle.fontFamily);
                        }
                        themeInstance.setTypography(typographyInstance);
                        this.addItem(themeInstance);
                    }
                }
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.THM_FTCH_ERR);
            }
        });
    }
    static getInstance() {
        if (!ASThemeLibrary.instance) {
            ASThemeLibrary.instance = new ASThemeLibrary();
        }
        return ASThemeLibrary.instance;
    }
}
exports.default = ASThemeLibrary.getInstance();
