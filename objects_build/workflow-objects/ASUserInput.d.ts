import { ASObject } from "../ASObject";
import { ASWorkflowExpression } from "./ASWorkflowExpression";
export declare class ASUserInput extends ASObject {
    private type;
    private value;
    private required;
    private xSchema;
    private workflowExpression;
    setWorkflowExpression: (expression: string) => void;
    getWorkflowExpression: () => ASWorkflowExpression;
    setType: (type: string) => void;
    getType: () => string;
    setValue: (value: string) => void;
    getValue: () => string;
    setXSchema: (schema: object) => void;
    getXSchema: () => object | [];
    getSchemaObject: () => object | [];
    setRequired: (required: boolean) => void;
    isRequired: () => boolean;
}
