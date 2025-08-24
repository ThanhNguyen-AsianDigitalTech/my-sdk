import { ASValidationTypes } from "./main/types";
export declare class ASValidationRule {
    private preCondition;
    private type;
    private errorMessage;
    private rule;
    setPreCondition: (precondition: string) => void;
    getPreConditon: () => string;
    setType: (type: ASValidationTypes) => void;
    getType: () => string;
    setErrorMessage: (message: string) => void;
    getErrorMessage: () => string;
    setRule: (rule: string | number) => void;
    getRule: () => string | number;
}
