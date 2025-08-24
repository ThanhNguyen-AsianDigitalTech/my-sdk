import { ASUserJourney } from "./ASUserJourney";
import { ASUserJourneyNode } from "./ASUserJourneyNode";
import { ASLibrary } from "./ASLibrary";
import { ASPaginationOptions } from "./main/types";
export declare class ASUserJourneyLibrary extends ASLibrary<ASUserJourney> {
    private pageNumber;
    private pageSize;
    private totalRecords;
    getPageSize: () => number;
    getTotalRecords: () => number;
    getPageNumber: () => number;
    addUserJourney(userJourneyName: string, screenListId: string[], isPublic?: boolean): Promise<void>;
    fetchNextUserJourney(paginationOptions: ASPaginationOptions): Promise<void>;
    addNode(userJourney: string, node: ASUserJourneyNode): void;
    removeNode(userJourney: string, nodeName: string): void;
    deleteItemById(id: string): Promise<void>;
    deleteItemByName(name: string): Promise<void>;
    private delete;
}
