import { ASWorkflowActionCriteriaTypes } from "../main/types";
import { ASWorkflowExpression } from "./ASWorkflowExpression";
export declare class ASWorkflowCriteria {
    private context;
    private condition;
    private type;
    private workflowExpression;
    setWorkflowExpression: (expression: string) => void;
    getWorkflowExpression: () => ASWorkflowExpression;
    setContext: (context: string) => void;
    getContext: () => string;
    setCondition: (condition: string) => void;
    getCondition: () => string;
    setType: (type: ASWorkflowActionCriteriaTypes) => void;
    getType: () => "regex" | "jsonpath";
}
