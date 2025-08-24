export declare class ASPreCondition {
    private action;
    private description;
    private testCaseId?;
    setAction: (action: string) => void;
    getAction: () => string;
    setDescription: (description: string) => void;
    getDescription: () => string;
    setTestCaseId: (testCaseId: string) => void;
    getTestCaseId: () => string | undefined;
}
