import { ASObject } from "./ASObject";
import { ASDataTypes } from "./main/types";
export declare class ASVariable extends ASObject {
    private dataType;
    private defaultValue;
    constructor(name: string, dataType: ASDataTypes, description?: string);
    setDataType: (dataType: ASDataTypes) => void;
    getDataType: () => "string" | "number" | "boolean" | "object" | "array" | "currency" | "time" | "date time";
    setDefaultValue: (defaultValue: any) => void;
    getDefaultValue: () => any;
    getPayload(): {
        id: string;
        name: string;
        description: string;
        dataType: "string" | "number" | "boolean" | "object" | "array" | "currency" | "time" | "date time";
        defaultValue: any;
        lastUpdatedTime: string;
        createdAt: string;
    };
    save(): Promise<void>;
}
