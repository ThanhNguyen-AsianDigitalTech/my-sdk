export declare class ASConfigObject {
    [key: string]: string | number | ASConfigObject | ASFieldObject | boolean;
}
export declare class ASFieldObject {
    [key: string]: ASConfigObject | any;
}
