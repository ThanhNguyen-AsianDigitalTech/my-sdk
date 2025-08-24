export class ASFirebaseConfig {
  googleService: string;

  constructor(service?: string) {
    if (service) {
      this.googleService = service;
    }
  }

  public getGoogleService = () => {
    return this.googleService;
  };

  public setGoogleService = (service: string) => {
    this.googleService = service;
  };
}
