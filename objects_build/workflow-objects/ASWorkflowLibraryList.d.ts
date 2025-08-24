import { ASWorkflowLibrary } from "./ASWorkflowLibrary";
import { ASObjectList } from "../ASObjectList";
export declare class ASWorkflowLibraryList extends ASObjectList<ASWorkflowLibrary> {
    fetchWorkflowLibraryList: () => Promise<void>;
    createWorkflowLibrary: (title: string, summary?: string, version?: string) => Promise<void>;
    getDefaultWorkflowLibraryList: () => void;
    addWorkflowLibrary: (workflowLibrary: ASWorkflowLibrary) => void;
    search: () => Promise<void>;
}
