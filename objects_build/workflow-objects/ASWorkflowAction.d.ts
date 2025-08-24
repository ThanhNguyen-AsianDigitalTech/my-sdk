import { ASWorkflowActionCriteriaTypes } from "../main/types";
import { ASWorkflowCriteria } from "./ASWorkflowCriteria";
export type ACTION_TYPE = "goto" | "end" | "retry";
export declare class ASWorkflowAction {
    private name;
    private type;
    private stepId;
    private criteria;
    setName: (name: string) => void;
    getName: () => string;
    setType: (type: ACTION_TYPE) => void;
    getType: () => ACTION_TYPE;
    setStepId: (stepId: string) => void;
    getStepId: () => string;
    setCriteria: (criteria: ASWorkflowCriteria[]) => void;
    addCriteria: (context: string, condition: string, type?: ASWorkflowActionCriteriaTypes) => ASWorkflowCriteria;
    getCriteria: () => ASWorkflowCriteria[];
}
