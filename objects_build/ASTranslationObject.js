"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASTranslationObject = void 0;
class ASTranslationObject {
    constructor(translationObject) {
        this.languages = [];
        this.getUseApi = () => {
            return this.useApi;
        };
        this.setUseApi = (useApi) => {
            this.useApi = useApi;
        };
        this.getUseFirebase = () => {
            return this.useFirebase;
        };
        this.setUseFirebase = (useFirebase) => {
            this.useFirebase = useFirebase;
        };
        this.getLanguages = () => {
            return this.languages;
        };
        this.setLanguages = (languages) => {
            this.languages = languages;
        };
        this.addLanguages = (language) => {
            this.languages.push(language);
        };
        if (translationObject) {
            this.useApi = translationObject === null || translationObject === void 0 ? void 0 : translationObject.useApi;
            this.useFirebase = translationObject === null || translationObject === void 0 ? void 0 : translationObject.useFirebase;
            this.languages = translationObject === null || translationObject === void 0 ? void 0 : translationObject.languages;
        }
    }
}
exports.ASTranslationObject = ASTranslationObject;
