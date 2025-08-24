export class ASConfigObject {
  [key: string]: string | number | ASConfigObject | ASFieldObject | boolean;
}

export class ASFieldObject {
  [key: string]: ASConfigObject | any;
}
