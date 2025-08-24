import { ASObjectList } from "./ASObjectList";
import { ASScreen, NavigationTypes } from "./ASScreen";
export declare class ASScreenList extends ASObjectList<ASScreen> {
    private pageNumber;
    private summaryPageNumber;
    private pageSize;
    private totalRecords;
    getScreensByNavigationType: (navigationType: NavigationTypes) => ASScreen[];
    getScreenGroupNameList: () => string[];
    getScreensByGroup: (tabGroup: string) => ASScreen[];
    isAllRecordsFetched: () => boolean;
    isAllSummaryRecordsFetched: () => boolean;
    getPageSize: () => number;
    getTotalRecords: () => number;
    getPageNumber: () => number;
    private incrementPageNumber;
    private incrementSummaryPageNumber;
    getSummaryPageNumber: () => number;
    fetchNextScreens: (summary?: boolean, pageSize?: number, sort?: string, screenIds?: any[]) => Promise<ASScreen[]>;
    fetchScreenByIds: (screenIdData: any[]) => Promise<ASScreen[]>;
    private initializeWidgetTree;
    getFirstScreen: () => ASScreen | undefined;
    delete: (id: string) => Promise<void>;
}
