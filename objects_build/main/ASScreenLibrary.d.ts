import { ASConfigObject } from "../ASConfigObject";
import { ASObjectList } from "../ASObjectList";
import { ASScreen } from "../ASScreen";
import { ASScreenComponent } from "../ASScreenComponent";
import { ASWidget } from "../ASWidget";
import { ASScreenTemplateTypes } from "./types";
type ASScreenLibraryPaginationOptions = {
    pageNumber: number;
    pageSize: number;
    sort?: string;
};
export declare class ASScreenLibrary extends ASObjectList<ASScreen> {
    private static instance;
    private totalRecordsScreenTemplate;
    private totalRecordsLayoutTemplate;
    getTotalRecordsScreenLayout: () => number;
    getTotalRecordsLayoutTemplate: () => number;
    static getInstance(): ASScreenLibrary;
    fetchAllScreenTemplates: (summary?: boolean) => Promise<ASScreen[]>;
    fetchNextScreen: ({ paginationOptions, type, searchText, summary, }: {
        paginationOptions: ASScreenLibraryPaginationOptions;
        type?: "ScreenTemplate" | "LayoutTemplate" | undefined;
        searchText?: string | undefined;
        summary?: boolean | undefined;
    }) => Promise<ASScreen[] | undefined>;
    private fetchScreensTemplateSummary;
    fetchScreenMetadata: (screenId: string, deep?: boolean) => Promise<ASConfigObject[]>;
    fetchScreenByIds: (screenIdData: any[]) => Promise<ASScreen[]>;
    static initializeWidgetTree(widgetJson: any, screenRef: ASScreen, summary?: boolean, component?: ASScreenComponent, parentWidget?: ASWidget | null): Promise<void>;
    static createASScreenFromDataSouce: (scrInstance: ASScreen, scr: any) => Promise<ASScreen>;
    private fetchAllScreenForTemplate;
}
declare const _default: ASScreenLibrary;
export default _default;
