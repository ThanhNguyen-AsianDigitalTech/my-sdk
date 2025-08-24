import { ASWorkflow } from "..";
import { ASObjectList } from "../ASObjectList";
import { ASPaginationOptions } from "../main/types";
export declare class ASWorkflowList extends ASObjectList<ASWorkflow> {
    private pageNumber;
    private pageSize;
    private totalRecords;
    getPageNumber: () => number;
    getPageSize: () => number;
    getTotalRecords: () => number;
    fetchNextWorkflows: (paginationOptions: ASPaginationOptions) => Promise<void>;
}
