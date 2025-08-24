import { ASBranch } from "./ASBranch";
import { ASObjectList } from "./ASObjectList";
export declare class ASBranchList extends ASObjectList<ASBranch> {
    private pageNumber;
    private pageSize;
    private totalRecords;
    isAllRecordsFetched: () => boolean;
    getPageSize: () => number;
    getTotalRecords: () => number;
    getPageNumber: () => number;
    private incrementPageNumber;
    addBranch: (branchName: string, isFunction: boolean, functionName?: string) => ASBranch;
    fetchNextBranches: (pageSize?: number) => Promise<ASBranch[]>;
    getBranchByExpression: () => void;
    delete: (id: string) => Promise<void>;
}
