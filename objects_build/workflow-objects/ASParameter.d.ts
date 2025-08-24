import { ASDataTypes } from "../main/types";
import { ASWorkflowExpression } from "./ASWorkflowExpression";
export type INTypes = "query" | "path" | "body" | "header" | "cookie" | "expression";
export declare class ASParameter {
    private name;
    private in;
    private value;
    private type;
    private workflowExpression;
    setWorkflowExpression: (expression: string) => void;
    getWorkflowExpression: () => ASWorkflowExpression;
    setName: (name: string) => void;
    getName: () => string;
    setValue: (value: string) => void;
    getValue: () => string;
    setIn: (inputType: INTypes) => void;
    getInType: () => INTypes;
    setType: (type: ASDataTypes) => void;
    getType: () => "string" | "number" | "boolean" | "object" | "array" | "currency" | "time" | "date time";
}
