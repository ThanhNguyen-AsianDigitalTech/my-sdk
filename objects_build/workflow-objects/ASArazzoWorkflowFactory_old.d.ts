import { ASWorkflow } from "./ASWorkflow";
export interface IArazzoError {
    path: string;
    params: any;
    message: string;
    lineNumber?: {
        startLineNumber: number;
        endLineNumber: number;
        startColumn: number;
        endColumn: number;
    };
}
export declare class ASArazzoWorkflowFactory {
    private static errors;
    private static invalidStepOutputs;
    private static workflow;
    private static supportedVersion;
    static validateSpecification(specificationString: string, languageInput?: "YAML" | "JSON"): Promise<{
        errors: IArazzoError[];
        workflow: ASWorkflow;
        supportedVersions: string[];
    }>;
    private static getSupportedVersions;
    private static getValidationSchema;
    private static validateWorkflowId;
    private static convertPath;
    private static updateLineNumber;
    /**
     * Gets the closest existing node by path.
     * If a key is missing, it returns the last found valid parent node.
     */
    private static getNodeByPathForYaml;
    /**
     * Gets the line and column number from a position in the YAML string.
     */
    private static getLineAndColumnFromPositionForYaml;
    private static clearWorkflow;
    private static validateWorkflowSteps;
    private static validateStepReference;
    private static isValidRegex;
    private static isJsonPathValid;
    private static checkAllPathParamsAreDefined;
    private static isPathParameterExist;
    private static validateNextStepIdSuccessAndFailure;
    private static processValue;
    private static isStepReferencesExists;
    private static isMultiline;
    private static validateWorkflowOutputs;
    /**
     * Validates a single workflow output entry
     * @param key The output key
     * @param value The output value/expression
     * @param invalidSteps Optional list of invalid step IDs to skip
     */
    private static validateSingleWorkflowOutput;
    /**
     * Validates expression syntax and returns validation result
     * @param value The expression to validate
     * @returns Object with validation status and optional error message
     */
    private static validateExpressionSyntax;
    /**
     * Validates step output references in workflow outputs
     * @param value The output value containing step reference
     * @param outputPath The JSON path for error reporting
     * @param key The output key
     * @param extractedData Parsed step reference data
     * @param invalidSteps Optional list of invalid step IDs
     * @returns true if validation passes, false otherwise
     */
    private static validateStepOutputReference;
    /**
     * Creates a workflow output if no validation errors exist
     * @param key The output key
     * @param value The output value/expression
     */
    private static createWorkflowOutput;
    private static checkPathAvailable;
    private static validateJsonPointerAgainstSchema;
    private static validateWorkflowInputs;
    private static isSchemaPathAvailable;
    private static getSchemaFromPart;
    private static checkCircularDependency;
    private static readSourceDescriptions;
    private static isAuthorizationWorkflow;
    private static readWorkflowInfoData;
    private static readArazzoInfo;
    private static checkErrorsHavingMissingPropertiesOf;
    private static getObjectByPath;
    private static removeErrorsHavingMissingProperties;
    private static isJsonObject;
    private static hasMultipleWorkflows;
    private static hasWorkflowRefInSteps;
    private static addErrorMessage;
    private static resolveSpecification;
    private static findInputsInString;
    private static findTypeForStepParameters;
    private static isValidStepReference;
    private static extractStepDetails;
    private static identifySuccessSchema;
    private static findTypeFromJsonSchema;
    private static splitOutputInfo;
    private static extractPartsRequestParts;
    private static identifyType;
    private static resolveOperationPath;
    private static resolveSwaggerFile;
    private static extractBaseUrlSwagger;
    private static getEndpointLastPart;
    private static resolveOperationId;
    private static resolveFullSchema;
    static importPublicWorkflow(file: Blob): Promise<any>;
    static generateSequenceDiagramTask(file: Blob): Promise<any>;
    static getStatusSequenceDiagramTask(taskId: string): Promise<any>;
    static getPublicWorkflowById(publicWorkflowId: string): Promise<any>;
    static removePublicWorkflowById(publicWorkflowId: string): Promise<any>;
}
