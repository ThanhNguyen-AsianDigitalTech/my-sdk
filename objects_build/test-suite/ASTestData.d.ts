import { ASObject } from "../ASObject";
export declare class ASTestData extends ASObject {
    private type;
    private isLock;
    private value;
    setValue: (value: string) => void;
    getValue(): string;
    setType: (type: string) => void;
    getType: () => string;
    setIsLock: (isLock: boolean) => void;
    getIsLock: () => boolean;
}
