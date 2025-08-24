import { ASStateTypes } from "./main/enums";
import { ASDependencyGraph } from "./dependency-graph/ASDependencyGraph";
export declare class ASObject {
    protected lastUpdatedTime: string;
    protected lastSavedTime: string;
    protected version: string;
    protected name: string;
    protected id: string;
    protected description: string;
    private state;
    private dependencyGraph;
    constructor();
    getDeletable(): {
        canDelete: boolean;
        dependencies?: undefined;
        contexts?: undefined;
    } | {
        canDelete: boolean;
        dependencies: import("./dependency-graph/ASDependencyGraph").ASDependencyIncomingLink[];
        contexts: string[];
    };
    getDependencyGraph(): ASDependencyGraph;
    setDependencyGraph(value: ASDependencyGraph): void;
    create: (name: string, version: string) => void;
    rename: (name: string) => void;
    setId: (id: string) => void;
    getId: () => string;
    setName: (name: string) => void;
    getName: () => string;
    setLastUpdatedTime: (dateTime?: string) => void;
    getLastUpdatedTime: () => string;
    setLastSavedTime: (dateTime?: string) => void;
    getLastSavedTime: () => string;
    setVersion: (version: string) => void;
    getVersion: () => string;
    setDescription: (description: string) => void;
    getDescription: () => string;
    setState: (state: ASStateTypes) => void;
    getState: () => ASStateTypes;
}
