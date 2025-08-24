import { ASLibrary } from "../ASLibrary";
import { ASWorkflow } from "./ASWorkflow";
import { ASPaginationOptions } from "../main/types";
export declare class ASWorkflowLibrary extends ASLibrary<ASWorkflow> {
    private pageNumber;
    private summaryPageNumber;
    private pageSize;
    private totalRecords;
    constructor(libraryName?: string);
    private incrementPageNumber;
    getPageSize: () => number;
    getTotalRecords: () => number;
    getPageNumber: () => number;
    private incrementSummaryPageNumber;
    getSummaryPageNumber: () => number;
    isAllRecordsFetched: () => boolean;
    isAllSummaryRecordsFetched: () => boolean;
    addWorkflow: (name: string, description: string) => ASWorkflow;
    getWorkflowServices: () => string[];
    getWorkflowServicesByName: (workflowName: string) => string[];
    fetchWorkflowList: (paginationOptions: ASPaginationOptions) => Promise<void>;
    fetchNextWorkflows: (pageSize?: number, summary?: boolean, sort?: string) => Promise<ASWorkflow[]>;
    private initializeSummaryWorkflows;
    fetchWorkflowByIds: (workflowIdData: any[]) => Promise<ASWorkflow[]>;
    getPayload: () => {
        id: string;
        title: string;
        summary: string;
        version: string;
    };
    save(): Promise<void>;
    private findExistingWorkflowLibrary;
    rollbackFailedWorkflows(): void;
}
