import { ASParameter } from "./ASParameter";
import { ASWorkflowStep } from "./ASWorkflowStep";
import { ASWorkflowExpression } from "./ASWorkflowExpression";
export declare class ASWorkflowOutput {
    private name;
    private outputRef;
    private output;
    private step;
    private workflowExpression;
    setWorkflowExpression: (expression: string) => void;
    getWorkflowExpression: () => ASWorkflowExpression;
    getName: () => string;
    setName: (name: string) => void;
    setOutputRef: (outputRef: string) => void;
    getOutputRef: () => string;
    setOutput: (output: ASParameter) => void;
    getOutput: () => ASParameter;
    setWorkflowStep: (workflowStep: ASWorkflowStep) => void;
    getWorkflowStep: () => ASWorkflowStep;
}
