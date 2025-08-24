export class ASEnvironment {
  private id: string;
  private environmentType: string;
  private attribute: string;
  private value: string;

  public setId = (id: string) => {
    this.id = id;
  };

  public getId = () => {
    return this.id;
  };

  public setEnvironmentType = (environment: string) => {
    this.environmentType = environment;
  };

  public getEnvironmentType = () => {
    return this.environmentType;
  };

  public setAttribute = (attribute: string) => {
    this.attribute = attribute;
  };

  public getAttribute = () => {
    return this.attribute;
  };

  public setValue = (value: string) => {
    this.value = value;
  };

  public getValue = () => {
    return this.value;
  };
}
