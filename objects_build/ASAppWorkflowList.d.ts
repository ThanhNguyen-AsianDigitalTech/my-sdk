import { ASAppWorkflow } from "./ASAppWorkflow";
import { ASObjectList } from "./ASObjectList";
export declare class ASAppWorkflowList extends ASObjectList<ASAppWorkflow> {
    private pageNumber;
    private summaryPageNumber;
    private pageSize;
    private totalRecords;
    isAllRecordsFetched: () => boolean;
    isAllSummaryRecordsFetched: () => boolean;
    getPageSize: () => number;
    getTotalRecords: () => number;
    getPageNumber: () => number;
    private incrementPageNumber;
    private incrementSummaryPageNumber;
    getSummaryPageNumber: () => number;
    fetchNextAppWorkflows: (summary?: boolean, pageSize?: number) => Promise<void>;
    private bindWorkflowReferences;
    /**
     *
     * @param id workflow mapping id
     */
    delete: (id: string) => Promise<void>;
}
