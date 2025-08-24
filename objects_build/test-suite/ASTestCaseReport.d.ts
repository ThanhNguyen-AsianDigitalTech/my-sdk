import { ASTestSuiteStatus } from "../main/types";
export declare class ASTestCaseReport {
    private status;
    private errorDescription;
    setStatus: (status: ASTestSuiteStatus) => void;
    getStatus: () => ASTestSuiteStatus;
    setErrorDescription: (errorDescription: string) => void;
    getErrorDescription: () => string;
}
