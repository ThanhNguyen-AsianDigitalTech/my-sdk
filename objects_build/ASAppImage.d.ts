import { ASObject } from "./ASObject";
export declare class ASAppImage extends ASObject {
    private imageUrl;
    private order;
    setImageUrl: (imageUrl: string) => void;
    getImageUrl: () => string;
    setOrder: (order: number) => void;
    getOrder: () => number;
}
