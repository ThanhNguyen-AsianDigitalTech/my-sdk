export declare class ASTranslationObject {
    useApi: boolean;
    useFirebase: boolean;
    languages: string[];
    constructor(translationObject?: ASTranslationObject);
    getUseApi: () => boolean;
    setUseApi: (useApi: boolean) => void;
    getUseFirebase: () => boolean;
    setUseFirebase: (useFirebase: boolean) => void;
    getLanguages: () => string[];
    setLanguages: (languages: string[]) => void;
    addLanguages: (language: string) => void;
}
