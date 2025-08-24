import { ASAppHeader } from "../app-header/ASAppHeader";
import { ASObjectList } from "../ASObjectList";
export declare class ASAppHeaderManager extends ASObjectList<ASAppHeader> {
    private includeAppHeader;
    setIncludeAppHeader(includeAppHeader: boolean): void;
    getIncludeAppHeader(): boolean;
    clone(template: string): ASAppHeader;
}
