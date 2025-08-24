import { ASFile } from "../ASFile";
import { ASWorkflowLibrary } from "../workflow-objects/ASWorkflowLibrary";
import { IValidationResult } from "../workflow-objects/ASArazzoWorkflowFactory";
export declare class ASFileImporter {
    file: ASFile;
    importRemoteFileFromURL(fileUrl: string): Promise<ASFile>;
    private importLocalFile;
    importFile(file: File | string): Promise<ASFile>;
    private isJsonContent;
    private importBufferFile;
    private isYamlContent;
    private processFileContent;
    private readFileAsText;
    /**
     * Import workflow file and process it through ASArazzoWorkflowFactory
     * Returns a ASWorkflowLibrary containing the processed workflows
     */
    importWorkflowFile(file: File | string, workflowLibrary?: ASWorkflowLibrary): Promise<IValidationResult>;
    private uploadOriginalFilesForWorkflows;
}
