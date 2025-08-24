"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASAppHeaderTitle = void 0;
const ASObjectList_1 = require("../ASObjectList");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
class ASAppHeaderTitle {
    constructor() {
        //   private typography: string;
        this.properties = new ASObjectList_1.ASObjectList;
        this.getStyleProperties = (withNullValues = false) => {
            var _a, _b, _c;
            const propertyObject = {};
            for (const property of this.properties) {
                const value = (_a = property.getValue()) === null || _a === void 0 ? void 0 : _a.value;
                if (property.getIsStyleProp() &&
                    property.getStyleProp() !== "null" &&
                    (withNullValues || value !== null)) {
                    if (!propertyObject[property.getStyleProp()]) {
                        propertyObject[property.getStyleProp()] = {};
                    }
                    propertyObject[property.getStyleProp()][property.getName()] =
                        (_b = property.getValue()) === null || _b === void 0 ? void 0 : _b.value;
                }
                else if (property.getIsStyleProp() &&
                    property.getStyleProp() === "null" &&
                    (withNullValues || value !== null)) {
                    propertyObject[property.getName()] = (_c = property.getValue()) === null || _c === void 0 ? void 0 : _c.value;
                }
            }
            return propertyObject;
        };
    }
    setTitle(title) {
        this.title = title;
    }
    getTitle() {
        return this.title;
    }
    //   public setTypography(typography: string) {
    //     const currentTheme = AppStudioSDK.getAppManager()
    //       .getCurrentApp()
    //       .getApplicationConfig()
    //       .getAppTheme();
    //     const typoStyle = currentTheme
    //       .getTypography()
    //       .getTextStyles()
    //       .find((typo) => typo.getName() === typography);
    //     if (!typoStyle) {
    //       throw new Error(ERROR_MESSAGES.INVALID_TYPOGRAPHY_NAME);
    //     } else {
    //       this.typography = typoStyle.getName();
    //       this.setProperty("fontSize", typoStyle.getFontSize());
    //       this.setProperty("color", typoStyle.getColor());
    //       this.setProperty("fontFamily", typoStyle.getFontFamily());
    //       this.setProperty("fontWeight", typoStyle.getFontWeight());
    //       this.setProperty("letterSpacing", typoStyle.getLetterSpacing());
    //       if (typoStyle.getItalic()) {
    //         this.setProperty("fontStyle", "italic");
    //       }
    //       if (typoStyle.getUnderline()) {
    //         this.setProperty("textDecorationLine", "underline");
    //       }
    //     }
    //   }
    //   public getTypography() {
    //     return this.typography;
    //   }
    setAlignment(alignment) {
        this.alignment = alignment;
    }
    getAlignment() {
        return this.alignment;
    }
    setProperty(name, value) {
        try {
            const findProperty = this.properties.getItemByName(name);
            if (!findProperty) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.PROPERTY_NOT_FOUND.replace('${property}', name));
            }
            else {
                if (findProperty.getType() === "valueList" &&
                    !findProperty.getValueList().includes(value)) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.WDGT_PRP_VLUE_INCRCT);
                }
                const valueObj = {
                    value: value,
                };
                findProperty.setValue(valueObj);
            }
        }
        catch (err) { }
    }
    getProperties() {
        return this.properties;
    }
}
exports.ASAppHeaderTitle = ASAppHeaderTitle;
