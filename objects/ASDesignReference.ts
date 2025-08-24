export class ASDesignReference {
  private reference: string;

  public setReference = (reference: string) => {
    this.reference = reference;
  };

  public getReference = () => {
    return this.reference;
  };
}
