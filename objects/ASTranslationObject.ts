export class ASTranslationObject {
  useApi: boolean;
  useFirebase: boolean;
  languages: string[] = [];

  constructor(translationObject?: ASTranslationObject) {
    if (translationObject) {
      this.useApi = translationObject?.useApi;
      this.useFirebase = translationObject?.useFirebase;
      this.languages = translationObject?.languages;
    }
  }

  public getUseApi = () => {
    return this.useApi;
  };

  public setUseApi = (useApi: boolean) => {
    this.useApi = useApi;
  };

  public getUseFirebase = () => {
    return this.useFirebase;
  };

  public setUseFirebase = (useFirebase: boolean) => {
    this.useFirebase = useFirebase;
  };

  public getLanguages = () => {
    return this.languages;
  };

  public setLanguages = (languages: string[]) => {
    this.languages = languages;
  };

  public addLanguages = (language: string) => {
    this.languages.push(language);
  };
}
