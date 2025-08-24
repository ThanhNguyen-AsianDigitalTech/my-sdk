import { ASApp } from "./main/ASApp";
import { ASObjectList } from "./ASObjectList";
import { ASPaginationOptions } from "./main/types";
export declare class ASAppList extends ASObjectList<ASApp> {
    private pageNumber;
    private totalRecords;
    private pageSize;
    getPageNumber: () => number;
    getTotalRecords: () => number;
    getPageSize: () => number;
    getItems(): ASApp[];
    getApps: (paginationOptions: ASPaginationOptions) => Promise<void>;
    private initApp;
}
