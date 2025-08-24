import { ASConfigObject } from "../ASConfigObject";
export declare class ASHistoryManager {
    private snapshots;
    private getClassName;
    addSnapshot: (type: string, instanceObj: any, alias?: string) => void;
    getSnapshots: () => ASConfigObject;
}
