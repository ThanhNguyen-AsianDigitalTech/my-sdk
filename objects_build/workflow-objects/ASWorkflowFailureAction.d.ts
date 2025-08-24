import { ASWorkflowAction } from "./ASWorkflowAction";
export declare class ASWorkflowFailureAction extends ASWorkflowAction {
    private retryAfter;
    private retryLimit;
    getRetryAfter: () => number;
    getRetryLimit: () => number;
    setRetryAfter: (retryAfter: number) => void;
    setRetryLimit: (retryLimit: number) => void;
}
