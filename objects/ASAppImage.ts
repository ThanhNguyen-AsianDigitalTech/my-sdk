import { ASObject } from "./ASObject";

export class ASAppImage extends ASObject {
  private imageUrl: string;
  private order: number;

  public setImageUrl = (imageUrl: string) => {
    this.imageUrl = imageUrl;
  };

  public getImageUrl = (): string => {
    return this.imageUrl;
  };

  public setOrder = (order: number) => {
    this.order = order;
  };

  public getOrder = (): number => {
    return this.order;
  };
}
