import { ASObject } from "../ASObject";
export declare class ASSourceDescription extends ASObject {
    private url;
    private type;
    setUrl: (url: string) => void;
    setType: (type: string) => void;
    getUrl: () => string;
    getType: () => string;
}
