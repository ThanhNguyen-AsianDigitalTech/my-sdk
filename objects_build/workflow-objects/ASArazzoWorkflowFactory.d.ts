import { ASWorkflowLibrary } from "..";
import { ASWorkflow } from "./ASWorkflow";
export interface IArazzoError {
    path: string;
    params: any;
    message: string;
    workflowIndex?: number;
    lineNumber?: {
        startLineNumber: number;
        endLineNumber: number;
        startColumn: number;
        endColumn: number;
    };
}
export interface IValidationResult {
    errors: IArazzoError[];
    workflow: ASWorkflow;
    workflowLibrary: ASWorkflowLibrary;
    supportedVersions: string[];
    importedWorkflows: IImportedWorkflows[];
}
export interface IImportedWorkflows {
    id: string;
    version: string;
}
export declare class ASArazzoWorkflowFactory {
    private errors;
    private invalidStepOutputs;
    private workflow;
    private supportedVersion;
    private currentWorkflowIndex;
    processWorkflow(specificationString: string, languageInput: "YAML" | "JSON", workflowLibrary?: ASWorkflowLibrary): Promise<IValidationResult>;
    /**
     * Validates that all workflow names (workflowId) in the Arazzo specification are unique.
     *
     * This function checks for duplicate workflowId values across all workflows in the specification
     * and adds error messages with correct paths for any duplicates found.
     *
     * @param resolvedSpec - The resolved Arazzo specification containing workflows to validate
     */
    private checkForDuplicateWorkflowNames;
    /**
     * Validate multiple workflows and return a WorkflowLibrary containing all workflows
     */
    private validateMultipleWorkflows;
    /**
     * Validate a single workflow (used for both single and multiple workflow scenarios)
     */
    private validateSingleWorkflow;
    /**
     * Check if errors contain critical validation issues
     */
    private hasCriticalErrors;
    private getSupportedVersions;
    private getValidationSchema;
    private validateWorkflowId;
    private convertPath;
    private updateLineNumber;
    /**
     * Gets the closest existing node by path.
     * If a key is missing, it returns the last found valid parent node.
     */
    private getNodeByPathForYaml;
    /**
     * Gets the line and column number from a position in the YAML string.
     */
    private getLineAndColumnFromPositionForYaml;
    private clearWorkflow;
    private validateWorkflowSteps;
    private validateStepReference;
    private isValidRegex;
    private isJsonPathValid;
    private checkAllPathParamsAreDefined;
    private isPathParameterExist;
    private validateNextStepIdSuccessAndFailure;
    private processValue;
    private isStepReferencesExists;
    private isMultiline;
    private validateWorkflowOutputs;
    /**
     * Validates a single workflow output entry
     * @param key The output key
     * @param value The output value/expression
     * @param invalidSteps Optional list of invalid step IDs to skip
     */
    private validateSingleWorkflowOutput;
    private findStepReferencesInExpression;
    /**
     * Validates expression syntax and returns validation result
     * @param value The expression to validate
     * @returns Object with validation status and optional error message
     */
    private validateExpressionSyntax;
    /**
     * Validates step output references in workflow outputs
     * @param value The output value containing step reference
     * @param outputPath The JSON path for error reporting
     * @param key The output key
     * @param extractedData Parsed step reference data
     * @param invalidSteps Optional list of invalid step IDs
     * @returns true if validation passes, false otherwise
     */
    private validateStepOutputReference;
    /**
     * Creates a workflow output if no validation errors exist
     * @param key The output key
     * @param value The output value/expression
     */
    private createWorkflowOutput;
    private checkPathAvailable;
    private validateJsonPointerAgainstSchema;
    private validateWorkflowInputs;
    private isSchemaPathAvailable;
    private getSchemaFromPart;
    private checkCircularDependency;
    private readSourceDescriptions;
    private isAuthorizationWorkflow;
    private readWorkflowInfoData;
    private readArazzoInfo;
    private checkErrorsHavingMissingPropertiesOf;
    private getObjectByPath;
    private removeErrorsHavingMissingProperties;
    private isJsonObject;
    private hasMultipleWorkflows;
    private hasWorkflowRefInSteps;
    private addErrorMessage;
    private resolveSpecification;
    private findInputsInString;
    private findTypeForStepParameters;
    private isValidStepReference;
    private extractStepDetails;
    private identifySuccessSchema;
    private findTypeFromJsonSchema;
    private splitOutputInfo;
    private extractPartsRequestParts;
    private identifyType;
    private resolveOperationPath;
    private resolveSwaggerFile;
    private extractBaseUrlSwagger;
    private getEndpointLastPart;
    private resolveOperationId;
    private resolveFullSchema;
    importPublicWorkflow(file: Blob): Promise<any>;
    generateSequenceDiagramTask(file: Blob): Promise<any>;
    getStatusSequenceDiagramTask(taskId: string): Promise<any>;
    getPublicWorkflowById(publicWorkflowId: string): Promise<any>;
    removePublicWorkflowById(publicWorkflowId: string): Promise<any>;
}
