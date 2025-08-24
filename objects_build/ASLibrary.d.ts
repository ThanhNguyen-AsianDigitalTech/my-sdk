import { ASObjectList } from "./ASObjectList";
export declare class ASLibrary<T> extends ASObjectList<T> {
    private id;
    private name;
    private summary;
    private version;
    setId: (id: string) => void;
    getId: () => string;
    setName: (name: string) => void;
    getName: () => string;
    setSummary: (summary: string) => void;
    getSummary: () => string;
    getVersion: () => string;
    setVersion: (version: string) => void;
}
