import { ASObject } from "./ASObject";
import { ASDataTypes } from "./main/types";
export declare class ASScreenParameter extends ASObject {
    private type;
    constructor();
    setDataType: (dataType: ASDataTypes) => void;
    getDataType(): "string" | "number" | "boolean" | "object" | "array" | "currency" | "time" | "date time";
}
