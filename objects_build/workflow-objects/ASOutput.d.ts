import { ASDataTypes } from "../main/types";
import { ASParameter, INTypes } from "./ASParameter";
export declare class ASOutput {
    private parameters;
    getParameters: () => ASParameter[];
    setParameters: (parameters: ASParameter[]) => void;
    addOutputParameter: (name: string, inputType: INTypes, value: string, type?: ASDataTypes) => ASParameter;
}
