/* eslint-disable @typescript-eslint/no-var-requires */
import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import { ERROR_MESSAGES } from "../error-handler/ErrorConstants";
import $RefParser, { JSONSchema } from "@apidevtools/json-schema-ref-parser";
import {
  AppStudioSDK,
  ASFileImporter,
  ASParameter,
  ASUtils,
  ASWorkflowLibrary,
  ASWorkflowStep,
} from "..";
import { ASApi } from "./ASApi";
import { ASConfigObject } from "../ASConfigObject";
import { ASOutput } from "./ASOutput";
import { ASWorkflow } from "./ASWorkflow";
import {
  ASWorkflowActionCriteriaEnums,
  ASWorkflowInputTypes,
  INTypesEnums,
} from "../main/enums";
import { ASWorkflowInfo } from "./ASWorkflowInfo";
import { JSON_SCHEMA_TYPE } from "../assets/constants";
import { ASWorkflowFailureAction } from "./ASWorkflowFailureAction";
import { ASRequest } from "./ASRequest";
import { ASResponse } from "./ASResponse";
import { ASService } from "./ASService";
import { ASDataTypes } from "../main/types";
import { ASObjectList } from "../ASObjectList";
import { ASSourceDescription } from "./ASSourceDescription";
import yaml from "yaml";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
import SwaggerParser from "@apidevtools/swagger-parser";
import { applyPatch } from "fast-json-patch";
import { upperCaseFirst } from "text-case";
import * as yamlAST from "yaml-ast-parser";
import {
  ASWorkflowExpression,
  isJsonataExpression,
} from "./ASWorkflowExpression";
import { ASWorkflowContextType, ASValidationContextType } from "../main/enums";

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

interface IArazzoWorkflowSpec {
  workflowId: string;
  "x-isAuthorizationFlow"?: boolean;
  summary: string;
  description: string;
  inputs: JSONSchema;
  steps: any[];
}

interface IArazzoSpec {
  arazzo: string;
  info: string;
  "x-schemas"?: any;
  sourceDescriptions: any[];
  workflows: IArazzoWorkflowSpec[];
  components: any[];
}

type VariablesType = Record<string, { default?: string; enum?: string[] }>;

interface Operation {
  operationId: string;
  summary?: string;
  description?: string;
  parameters?: any[];
  responses?: any;
  requestBody?: any;
}

interface Paths {
  [path: string]: {
    [method: string]: Operation;
  };
}

interface ApiSpec {
  paths: Paths;
  components?: any;
  info?: any;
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

export class ASArazzoWorkflowFactory {
  private errors: IArazzoError[] = [];
  private invalidStepOutputs: string[];
  private workflow: ASWorkflow = new ASWorkflow();
  private supportedVersion: string[];
  private currentWorkflowIndex: number = 0; // Track current workflow being processed

  public async processWorkflow(
    specificationString: string,
    languageInput: "YAML" | "JSON",
    workflowLibrary?: ASWorkflowLibrary
  ): Promise<IValidationResult> {
    this.errors = [];
    this.invalidStepOutputs = [];
    this.workflow = new ASWorkflow();

    const language = languageInput || "JSON";

    let specification = undefined;
    try {
      if (language === "JSON") {
        specification = JSON.parse(specificationString);
      } else if (language === "YAML") {
        specification = specificationString;
      }
    } catch (error) {
      this.addErrorMessage("", "Invalid data format", {
        InvalidFormat: "Arazzo Specification",
      });
      return {
        errors: this.errors,
        workflow: this.workflow,
        supportedVersions: this.supportedVersion,
        importedWorkflows: [],
        workflowLibrary: workflowLibrary ?? new ASWorkflowLibrary(),
      };
    }

    // console.time("start-reading");
    const ajv = new Ajv2020({
      coerceTypes: true,
      useDefaults: true,
      removeAdditional: false,
      strictSchema: false,
      allErrors: true,
      strict: false,
      allowUnionTypes: true,
    });
    addFormats(ajv);
    const workflowDefinition = this.isJsonObject(specification);

    if (typeof workflowDefinition === "boolean" && !workflowDefinition)
      return {
        errors: this.errors,
        workflow: this.workflow,
        supportedVersions: this.supportedVersion,
        workflowLibrary: workflowLibrary ?? new ASWorkflowLibrary(),
        importedWorkflows: [],
      };
    const resolvedSpec = (await this.resolveSpecification(
      workflowDefinition
    )) as IArazzoSpec;

    //check storageBaseUrl provided or not
    if (!AppStudioSDK.getStorageBaseUrl()) {
      throw new Error(ERROR_MESSAGES.STORAGE_BASE_URL_NT_PROVIDED);
    }

    const supportedVersions = await this.getSupportedVersions();
    if (supportedVersions) {
      this.supportedVersion = supportedVersions;
    }
    //dynamic loading schema
    let validationSchema;
    const version = resolvedSpec?.arazzo;

    try {
      if (version) {
        validationSchema = (await this.getValidationSchema(version)) as any;
      } else {
        this.addErrorMessage("", ERROR_MESSAGES.REQ_ARAZZO, {
          missingProperty: "arazzo",
        });
        return {
          errors: this.errors,
          workflow: this.workflow,
          supportedVersions: this.supportedVersion,
          workflowLibrary: workflowLibrary ?? new ASWorkflowLibrary(),
          importedWorkflows: [],
        };
      }
    } catch (err) {
      return {
        errors: this.errors,
        workflow: this.workflow,
        supportedVersions: this.supportedVersion,
        workflowLibrary: new ASWorkflowLibrary(),
        importedWorkflows: [],
      };
    }

    const validate = ajv.compile(validationSchema);
    validate(workflowDefinition);

    validate.errors?.map((err) =>
      this.addErrorMessage(
        err.instancePath,
        err.message || "unknown",
        err.params
      )
    );

    const hasMultipleWorkflows =
      resolvedSpec.workflows && resolvedSpec.workflows.length > 1;

    if (hasMultipleWorkflows) {
      const hasDuplicateWorkflows =
        this.checkForDuplicateWorkflowNames(resolvedSpec);
      if (hasDuplicateWorkflows) {
        this.updateLineNumber(specificationString, language);
        return {
          errors: this.errors,
          workflow: this.workflow,
          supportedVersions: this.supportedVersion,
          workflowLibrary: workflowLibrary ?? new ASWorkflowLibrary(),
          importedWorkflows: [],
        };
      }

      const multiWorkflowResult = await this.validateMultipleWorkflows(
        resolvedSpec,
        validationSchema,
        specificationString,
        language,
        workflowLibrary
      );

      return multiWorkflowResult;
    } else {
      // Single workflow - maintain backward compatibility
      const singleResult = await this.validateSingleWorkflow(
        resolvedSpec,
        validationSchema,
        specificationString,
        language,
        0,
        workflowLibrary
      );
      return {
        errors: singleResult.errors,
        workflow: singleResult.workflow,
        supportedVersions: singleResult.supportedVersions,
        workflowLibrary: singleResult.workflowLibrary,
        importedWorkflows: singleResult.importedWorkflows,
      };
    }
  }

  /**
   * Validates that all workflow names (workflowId) in the Arazzo specification are unique.
   *
   * This function checks for duplicate workflowId values across all workflows in the specification
   * and adds error messages with correct paths for any duplicates found.
   *
   * @param resolvedSpec - The resolved Arazzo specification containing workflows to validate
   */
  private checkForDuplicateWorkflowNames(
    resolvedSpec: IArazzoSpec
  ): boolean {
    const { workflows } = resolvedSpec;
    // Early return if no workflows to validate
    if (!workflows || workflows.length === 0) {
      return false;
    }
    // Track workflow IDs with their first occurrence index
    const seenWorkflowIds = new Map<string, number>();
    // Track duplicate entries with their indices
    const duplicateEntries: Array<{ workflowId: string; index: number }> = [];
    // Check each workflow for duplicate workflowId
    for (let index = 0; index < workflows.length; index++) {
      const workflow = workflows[index];
      const { workflowId } = workflow;
      // Skip workflows that don't have a workflowId defined
      if (!workflowId) {
        continue;
      }

      // Check if this workflowId has been seen before
      if (seenWorkflowIds.has(workflowId)) {
        // Add this duplicate occurrence
        duplicateEntries.push({ workflowId, index });

        // Also add the first occurrence if not already added
        const firstIndex = seenWorkflowIds.get(workflowId)!;
        const alreadyAddedFirst = duplicateEntries.some(
          (entry) =>
            entry.workflowId === workflowId && entry.index === firstIndex
        );
        if (!alreadyAddedFirst) {
          duplicateEntries.push({ workflowId, index: firstIndex });
        }
      } else {
        // First time seeing this workflowId, record its index
        seenWorkflowIds.set(workflowId, index);
      }
    }
    // Add error messages for all duplicate entries
    for (const { workflowId, index } of duplicateEntries) {
      this.addErrorMessage(
        `/workflows/${index}/workflowId`,
        ERROR_MESSAGES.DUPLICATE_WORKFLOW_NAMES.replace(
          "${duplicateNames}",
          workflowId
        ),
        { duplicateWorkflow: workflowId }
      );
    }

    if (duplicateEntries.length > 0) {
      return true;
    } else {
      return false;
    }
  }

  /**
   * Validate multiple workflows and return a WorkflowLibrary containing all workflows
   */
  private async validateMultipleWorkflows(
    resolvedSpec: IArazzoSpec,
    validationSchema: any,
    specificationString: string,
    language: "YAML" | "JSON",
    workflowLibInstance?: ASWorkflowLibrary
  ): Promise<IValidationResult> {
    let workflowLibrary = new ASWorkflowLibrary();
    const addedWorkflows: IImportedWorkflows[] = [];
    if (workflowLibInstance) {
      workflowLibrary = workflowLibInstance;
    } else {
      // Set library info from the Arazzo info section
      if (resolvedSpec.info) {
        const info = resolvedSpec.info as any;
        workflowLibrary.setName(info.title || "Arazzo Workflow Library");
        workflowLibrary.setSummary(info.summary);
        workflowLibrary.setVersion(info.version || resolvedSpec.arazzo);
        // workflowLibrary.setDescription(info.description);
      }
    }
    const allErrors: IArazzoError[] = [];
    // Process each workflow
    for (let i = 0; i < resolvedSpec.workflows.length; i++) {
      this.currentWorkflowIndex = i;

      // Create a temporary spec with only one workflow for validation
      const singleWorkflowSpec = {
        ...resolvedSpec,
        workflows: [resolvedSpec.workflows[i]],
      };

      try {
        const workflowResult = await this.validateSingleWorkflow(
          singleWorkflowSpec,
          validationSchema,
          specificationString,
          language,
          i
        );

        // Add workflow-specific errors with workflow index
        const workflowErrors = workflowResult.errors.map((error: any) => ({
          ...error,
          workflowIndex: i,
          path: error.path.replace(/\/workflows\/0\//, `/workflows/${i}/`),
        }));

        allErrors.push(...workflowErrors);

        // If workflow has no critical errors, add it to the library
        if (
          workflowErrors.length === 0 ||
          !this.hasCriticalErrors(workflowErrors)
        ) {
          workflowLibrary.addItem(workflowResult.workflow);
          addedWorkflows.push({
            id: workflowResult.workflow.getName(),
            version: workflowResult.workflow.getWorkflowInfo().getVersion(),
          });
        }
      } catch (error) {
        throw error;
      }
    }
    const updatedLineNumbers =
      this.updateLineNumber(specificationString, language, allErrors) ?? [];

    return {
      errors: updatedLineNumbers,
      workflow: new ASWorkflow(),
      workflowLibrary: workflowLibrary,
      supportedVersions: this.supportedVersion,
      importedWorkflows: addedWorkflows,
    };
  }

  /**
   * Validate a single workflow (used for both single and multiple workflow scenarios)
   */
  private async validateSingleWorkflow(
    resolvedSpec: IArazzoSpec,
    validationSchema: any,
    specificationString: string,
    language: "YAML" | "JSON",
    workflowIndex: number = 0,
    workflowLibInstance?: ASWorkflowLibrary
  ): Promise<IValidationResult> {
    // Reset state for single workflow processing
    this.errors = [];
    this.invalidStepOutputs = [];
    this.workflow = new ASWorkflow();
    this.currentWorkflowIndex = workflowIndex;
    let workflowLibrary = new ASWorkflowLibrary();
    const addedWorkflows: IImportedWorkflows[] = [];
    // Validate against schema
    const ajv = new Ajv2020({
      coerceTypes: true,
      useDefaults: true,
      removeAdditional: false,
      strictSchema: false,
      allErrors: true,
      strict: false,
      allowUnionTypes: true,
    });
    addFormats(ajv);

    const validate = ajv.compile(validationSchema);
    validate(resolvedSpec);

    validate.errors?.map((err) =>
      this.addErrorMessage(
        err.instancePath,
        err.message || "unknown",
        err.params
      )
    );

    this.validateWorkflowId(resolvedSpec);
    this.readWorkflowInfoData(resolvedSpec);
    this.readArazzoInfo(resolvedSpec);
    this.isAuthorizationWorkflow(resolvedSpec);
    this.readSourceDescriptions(resolvedSpec);
    this.validateWorkflowInputs(resolvedSpec);

    const hasWorkflowRef = this.hasWorkflowRefInSteps(resolvedSpec);
    await this.validateWorkflowSteps(resolvedSpec, hasWorkflowRef?.stepIds);
    this.validateWorkflowOutputs(resolvedSpec, hasWorkflowRef?.stepIds);
    this.updateLineNumber(specificationString, language);

    if (workflowLibInstance) {
      workflowLibrary = workflowLibInstance;
    } else {
      const workflowInfo = this.workflow.getWorkflowInfo();
      workflowLibrary.setName(workflowInfo.getTitle());
      workflowLibrary.setSummary(workflowInfo.getSummary());
      workflowLibrary.setVersion(workflowInfo.getVersion());
    }

    workflowLibrary.addItem(this.workflow);
    addedWorkflows.push({
      id: this.workflow.getName(),
      version: this.workflow.getWorkflowInfo().getVersion(),
    });

    return {
      errors: this.errors,
      workflow: this.workflow,
      workflowLibrary: workflowLibrary,
      supportedVersions: this.supportedVersion,
      importedWorkflows: addedWorkflows,
    };
  }

  /**
   * Check if errors contain critical validation issues
   */
  private hasCriticalErrors(errors: IArazzoError[]): boolean {
    const criticalErrorPatterns = [
      "Invalid data format",
      "workflowId",
      "Invalid workflow format",
      "arazzo",
    ];

    return errors.some((error) =>
      criticalErrorPatterns.some((pattern) =>
        error.message.toLowerCase().includes(pattern.toLowerCase())
      )
    );
  }

  private async getSupportedVersions() {
    try {
      const fileImporter = new ASFileImporter();
      const res = await fileImporter.importRemoteFileFromURL(
        `${AppStudioSDK.getStorageBaseUrl()}/Arazzo/version-supported.json`
      );
      const data: { version: string; description: string }[] =
        res.getFileContent();

      return data?.map((version) => version.version);
    } catch (err) {
      throw new Error(ERROR_MESSAGES.CANNOT_GET_SUPPORT_VERSIONS);
    }
  }

  private async getValidationSchema(version: string) {
    try {
      const majorMinorVersion = version.split(".").slice(0, 2).join(".");

      const fileImporter = new ASFileImporter();
      const res = await fileImporter.importRemoteFileFromURL(
        `${AppStudioSDK.getStorageBaseUrl()}/Arazzo/schemas/${majorMinorVersion}/schema.json`
      );
      return res.getFileContent();
    } catch (err) {
      this.addErrorMessage(
        "",
        ERROR_MESSAGES.INVALID_ARAZZO_VERSION.replace("${version}", version),
        { invalidVersion: "arazzo" }
      );
      throw err;
    }
  }

  private validateWorkflowId(specification: any) {
    const { workflows } = specification;
    const workflowObj = workflows[0];
    if (!workflowObj?.workflowId) {
      this.addErrorMessage("/workflows/0", ERROR_MESSAGES.WF_ID_NOT_PROVIDED, {
        missingProperty: "workflowId",
      });
    }
  }

  private convertPath(path: string) {
    return path
      .replace(/^\/|\/$/g, "") // Remove leading/trailing slashes
      .split("/")
      .map((part: any) => (isNaN(part) ? part : `${part}`)) // Keep numbers as strings
      .join("."); // Join with dots
  }

  private updateLineNumber(
    specification: string,
    language: "YAML" | "JSON",
    customErrors?: IArazzoError[]
  ) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const jsonMap = require("json-source-map");
    let map: any;

    let jsonStringSource: any;
    if (language === "JSON") {
      jsonStringSource = jsonMap.parse(specification);
    } else {
      map = yamlAST.safeLoad(specification);
    }

    // Use customErrors if provided, otherwise use this.errors
    const errorsToProcess = customErrors || this.errors;

    const updatedErrors = errorsToProcess.map((error) => {
      const lineNumberObj: {
        startLineNumber: number;
        endLineNumber: number;
        startColumn: number;
        endColumn: number;
      } = {
        startLineNumber: 1,
        endLineNumber: 1,
        startColumn: 1,
        endColumn: 1,
      };
      try {
        if (language === "JSON") {
          const pathValidation = jsonStringSource?.pointers[error.path];
          if (pathValidation) {
            lineNumberObj["startLineNumber"] =
              (pathValidation?.value?.line ?? 0) + 1;
            lineNumberObj["endLineNumber"] =
              (pathValidation?.valueEnd?.line ?? 0) + 1;
            lineNumberObj["startColumn"] =
              (pathValidation?.value?.column ?? 0) + 1;
            lineNumberObj["endColumn"] =
              (pathValidation?.valueEnd?.column ?? 0) + 1;
          }
        }
        if (language === "YAML" && map) {
          const { node, parent } = this.getNodeByPathForYaml(
            map,
            this.convertPath(error.path)
          );
          if (node || parent) {
            const targetNode = node ?? parent;
            if (targetNode) {
              const { startPosition } = targetNode;
              const { line, column } = this.getLineAndColumnFromPositionForYaml(
                startPosition,
                specification
              );

              lineNumberObj.startLineNumber = line;
              lineNumberObj.endLineNumber = line;
              lineNumberObj.startColumn = column;
              lineNumberObj.endColumn = column;
            }
          }
        }
      } catch (error) {
        console.log("error", error);
      }
      return {
        ...error,
        lineNumber: lineNumberObj,
      };
    });
    // If customErrors was passed, return the updated array
    // Otherwise, update this.errors and don't return anything (keeping current behavior)
    if (customErrors) {
      return updatedErrors;
    } else {
      this.errors = updatedErrors;
    }
  }

  /**
   * Gets the closest existing node by path.
   * If a key is missing, it returns the last found valid parent node.
   */
  private getNodeByPathForYaml(
    node: yamlAST.YAMLNode,
    path: string
  ): { node: yamlAST.YAMLNode | null; parent: yamlAST.YAMLNode | null } {
    const keys = path.split(".");
    let currentNode: yamlAST.YAMLNode = node;
    let parentNode: yamlAST.YAMLNode | null = null;

    for (const key of keys) {
      if (currentNode.kind === yamlAST.Kind.MAP) {
        const mapNode = currentNode as yamlAST.YamlMap;
        const mapping = mapNode.mappings.find(
          (m) =>
            m.key.value === key || m.key.value === String(parseInt(key, 10))
        );

        if (mapping) {
          parentNode = currentNode;
          currentNode = mapping.value;
        } else {
          return { node: parentNode, parent: null }; // Return parent instead of null
        }
      } else if (currentNode.kind === yamlAST.Kind.SEQ) {
        const seqNode = currentNode as yamlAST.YAMLSequence;
        const index = parseInt(key, 10);
        if (!isNaN(index) && seqNode.items[index]) {
          parentNode = currentNode;
          currentNode = seqNode.items[index];
        } else {
          return { node: parentNode, parent: null };
        }
      } else {
        return { node: parentNode, parent: null };
      }
    }
    return { node: currentNode, parent: parentNode };
  }

  /**
   * Gets the line and column number from a position in the YAML string.
   */
  private getLineAndColumnFromPositionForYaml(
    position: number,
    yamlContent: string
  ): { line: number; column: number } {
    if (position > yamlContent.length) {
      position = yamlContent.length - 1; // Adjust to the last valid position
    }

    let line = 1;
    let column = 1;
    let currentPos = 0;

    for (let i = 0; i < yamlContent.length; i++) {
      if (currentPos === position) {
        return { line, column };
      }
      currentPos++;
      if (yamlContent[i] === "\n") {
        line++;
        column = 1;
      } else {
        column++;
      }
    }

    return { line, column };
  }

  private clearWorkflow() {
    this.workflow = new ASWorkflow();
  }

  private async validateWorkflowSteps(
    specification: any,
    invalidSteps?: string[]
  ) {
    if (!specification?.workflows?.length) {
      return;
    }

    const {
      workflows: [{ steps }],
    } = specification;

    if (!steps) {
      return;
    }

    if (!Array.isArray(steps)) {
      return;
    }

    for (const [stepIndex, step] of steps.entries()) {
      //in here we are skipping invalid steps. we are not reading it
      if (invalidSteps && invalidSteps?.includes(step.stepId)) {
        return; // Skip this step and continue to the next iteration
      }

      const {
        stepId,
        description,
        parameters,
        onSuccess,
        onFailure,
        outputs,
        successCriteria,
        operationId,
        operationPath,
        requestBody,
      } = step;

      let baseUrl;
      let endpoint: string | undefined;
      let httpMethod;
      let openApidesc = "";
      let requestBodyContentType = "";
      let requestBodySchema = "";
      let apiResponses: ASConfigObject = {};
      let extractedOperationId;
      let apiServiceName;

      if (operationId || operationPath) {
        let currentSourceDesc;

        if (operationPath) {
          const data = await this.resolveOperationPath(
            operationPath,
            this.workflow.getSourceDescription()
          );

          extractedOperationId = this.getEndpointLastPart(data.endpoint!);

          currentSourceDesc = data;
        } else if (operationId) {
          if (operationId.startsWith("$sourceDescriptions.")) {
            //Extract description name and operation ID

            const operationParts = operationId.match(
              /\$sourceDescriptions\.([^.]+)\.([^.]+)/
            );

            if (!operationParts) {
              throw new Error(ERROR_MESSAGES.INVALID_SRC_DESCRIPTION);
            }

            const sourceName = operationParts[1];
            const operationIdValue = operationParts[2];
            extractedOperationId = operationIdValue;

            const sourceDescriptionObj = this.workflow
              .getSourceDescription()
              .getItemByName(sourceName);

            if (!sourceDescriptionObj) {
              throw new Error(
                ERROR_MESSAGES.SRC_DESC_NOT_FOUND.replace(
                  "${sourceKey}",
                  sourceName
                )
              );
            }

            const swaggerUrl = sourceDescriptionObj.getUrl();
            const data = await this.resolveOperationId(
              swaggerUrl,
              operationIdValue,
              sourceName
            );

            currentSourceDesc = data;
          } else {
            const sourceDescriptionObj = Array.from(
              this.workflow.getSourceDescription()
            )[0];

            const swaggerUrl = sourceDescriptionObj.getUrl();

            extractedOperationId = operationId;
            const data = await this.resolveOperationId(
              swaggerUrl,
              operationId,
              sourceDescriptionObj.getName()
            );
            currentSourceDesc = data;
          }
        }

        endpoint = currentSourceDesc?.endpoint;
        httpMethod = currentSourceDesc?.method.toUpperCase();
        openApidesc = currentSourceDesc?.description;
        baseUrl = currentSourceDesc?.baseUrl;
        apiResponses = currentSourceDesc?.responses;
        apiServiceName = currentSourceDesc?.serviceName;
        const openApiReqBody = currentSourceDesc?.requestBody;

        if (openApiReqBody) {
          requestBodyContentType = Object.keys(openApiReqBody.content)[0];
          requestBodySchema =
            openApiReqBody?.content[requestBodyContentType]?.schema;
        }
      } else {
        baseUrl = step["x-baseUrl"];
        endpoint = step["x-endpoint"];
        httpMethod = step["x-method"];
        apiServiceName = step["x-serviceName"];
      }

      const workflowStep = this.workflow.addWorkflowStep(stepId);
      workflowStep.setDescription(description);

      //validate and assign parameters
      if (parameters) {
        //if parameters not an array stop loop
        const isParameterArray = Array.isArray(parameters);
        if (isParameterArray) {
          parameters.forEach((param: any, index: number) => {
            let isParameterValid = true;
            const parameterValue = param?.value;

            const validInTypes = Object.values(INTypesEnums);
            if (!validInTypes.includes(param?.in)) {
              this.addErrorMessage(
                `/workflows/0/steps/${stepIndex}/parameters/${index}/in`,
                ERROR_MESSAGES.INVALID_PARAMETER_IN_TYPE.replace(
                  "${parameterName}",
                  param?.name
                )
                  .replace("${stepId}", stepId)
                  .replace("${allowedTypes}", JSON.stringify(validInTypes)),
                { invalidParameter: param?.name }
              );
              isParameterValid = false;
            }

            const inputName = this.findInputsInString(param?.value)[0];

            if (inputName) {
              const isInputExist = this.workflow
                .getInputs()
                .find((input) => input.getName() === inputName);
              if (!isInputExist) {
                this.addErrorMessage(
                  `/workflows/0/steps/${stepIndex}/parameters/${index}/value`,
                  ERROR_MESSAGES.WORKFLOW_INPUT_REF_INVALID.replace(
                    "${parameter}",
                    param?.value
                  ).replace("${stepId}", stepId),
                  { invalidParameter: param?.name }
                );
                isParameterValid = false;
              }
            }
            //check parameters have step output references and validate it
            const stepRefs = this.isStepReferencesExists(param?.value);
            if (stepRefs) {
              const isValid = this.validateStepReference(
                param?.value,
                `/workflows/0/steps/${stepIndex}/parameters/${index}/value`,
                param?.name,
                stepId,
                ASValidationContextType.PARAMETERS
              );

              if (!isValid.status) {
                isParameterValid = false;
              }
            }

            if (param?.in === INTypesEnums.PATH) {
              const isExist = this.isPathParameterExist(endpoint!, param?.name);

              if (!isExist) {
                this.addErrorMessage(
                  `/workflows/0/steps/${stepIndex}/parameters/${index}/name`,
                  ERROR_MESSAGES.PATH_PARAMETER_NOT_DEFINED_IN_URL.replace(
                    "${value}",
                    param?.name
                  )
                    .replace("${url}", endpoint!)
                    .replace("${stepId}", stepId),
                  { invalidParameter: param?.name }
                );
                isParameterValid = false;
              }
            }

            if (!isParameterValid) {
              return;
            }

            const parameterInstance = workflowStep.addInputParameter(
              param?.name,
              param?.in,
              parameterValue
            );

            parameterInstance.setWorkflowExpression(parameterValue);

            const parameterType = this.findTypeForStepParameters(
              parameterValue,
              this.workflow
            );

            if (parameterType) parameterInstance.setType(parameterType);
          });
        }
      }

      if (successCriteria) {
        for (const [criteriaIndex, criteriaObj] of successCriteria.entries()) {
          const { condition, context, type } = criteriaObj;
          let isExpression = true;
          if (context || condition) {
            const exprResult = ASWorkflowExpression.isArazzoExpression(
              context || condition,
              ASWorkflowContextType.SUCCESS_CRITERIA
            );

            if (
              typeof exprResult === "object" &&
              exprResult.success === false
            ) {
              isExpression = false;
            } else if (typeof exprResult === "boolean") {
              isExpression = exprResult;
            }
          }

          if (!isExpression) {
            this.addErrorMessage(
              `/workflows/0/steps/${stepIndex}/successCriteria/${criteriaIndex}`,
              ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace(
                "${input}",
                context || condition
              ).replace("${object}", "successCriteria"),
              { inValidCriteriaContext: context || condition }
            );
          }

          if (type && !isExpression) {
            if (
              !isExpression &&
              type !== ASWorkflowActionCriteriaEnums.JSONPATH &&
              type !== ASWorkflowActionCriteriaEnums.REGEX
            ) {
              this.addErrorMessage(
                `/workflows/0/steps/${stepIndex}/successCriteria/${criteriaIndex}`,
                ERROR_MESSAGES.INVALID_CRITERIA_TYPE_SUCCESS_CRITERIA.replace(
                  "${type}",
                  type
                ),
                { invalidCriteriaType: type }
              );
              return;
            }

            if (
              type === ASWorkflowActionCriteriaEnums.JSONPATH &&
              condition &&
              !isExpression
            ) {
              const isValid = this.isJsonPathValid(condition);
              if (!isValid) {
                this.addErrorMessage(
                  `/workflows/0/steps/${stepIndex}/successCriteria/${criteriaIndex}`,
                  ERROR_MESSAGES.INVALID_JSON_PATH.replace(
                    "${jsonpath}",
                    condition
                  ).replace("${objectType}", "successCriteria"),
                  { invalidRegex: condition }
                );
              }
            }

            if (
              type === ASWorkflowActionCriteriaEnums.REGEX &&
              condition &&
              !isExpression
            ) {
              const isValid = this.isValidRegex(condition);
              if (!isValid) {
                this.addErrorMessage(
                  `/workflows/0/steps/${stepIndex}/successCriteria/${criteriaIndex}`,
                  ERROR_MESSAGES.INVALID_REG_EX.replace(
                    "${regex}",
                    condition
                  ).replace("${objectType}", "successCriteria"),
                  { invalidRegex: condition }
                );
              }
            }
          }

          const successCriteria = workflowStep.addSuccessCriteria(
            condition,
            context,
            type
          );

          if (isExpression) {
            successCriteria.setWorkflowExpression(context || condition);
          }
        }
      }

      if (onSuccess) {
        //if onSuccess not a array. stop the loop
        const isOnSuccessArray = Array.isArray(onSuccess);
        if (isOnSuccessArray) {
          for (const [successIndex, success] of onSuccess.entries()) {
            const { name, criteria, type, stepId } = success;

            //check circular dependency
            if (type === "goto" && stepId) {
              const isCircularDependency = this.checkCircularDependency(
                steps,
                workflowStep.getStepId(),
                stepId,
                `/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}`,
                "onSuccess"
              );

              const isStepIdValid = this.validateNextStepIdSuccessAndFailure(
                stepId,
                steps,
                `/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}/stepId`,
                workflowStep.getStepId(),
                "onSuccess"
              );

              if (isCircularDependency || !isStepIdValid) {
                continue;
              }
            }

            const successAction = workflowStep.addWorkflowAction(
              "SUCCESS_ACTION",
              type,
              stepId
            );
            successAction.setName(name);

            //if criteria not a array. stop the loop
            if (!Array.isArray(criteria)) {
              continue;
            }
            criteria.forEach((crt: any, index: number) => {
              let isExpression = true;
              if (crt?.context || crt?.condition) {
                const exprResult = ASWorkflowExpression.isArazzoExpression(
                  crt?.context || crt?.condition,
                  ASWorkflowContextType.ON_SUCCESS
                );

                if (
                  typeof exprResult === "object" &&
                  exprResult.success === false
                ) {
                  isExpression = false;
                } else if (typeof exprResult === "boolean") {
                  isExpression = exprResult;
                }
              }

              if (!isExpression) {
                this.addErrorMessage(
                  `/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}/criteria/${index}`,
                  ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace(
                    "${input}",
                    crt?.context || crt?.condition
                  ).replace("${object}", "onSuccess"),
                  { inValidCriteriaContext: crt?.context || crt?.condition }
                );
              }

              if (!isExpression && crt?.type) {
                if (
                  !isExpression &&
                  crt?.type !== ASWorkflowActionCriteriaEnums.JSONPATH &&
                  crt?.type !== ASWorkflowActionCriteriaEnums.REGEX
                ) {
                  this.addErrorMessage(
                    `/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}/criteria/${index}`,
                    ERROR_MESSAGES.INVALID_CRITERIA_TYPE.replace(
                      "${type}",
                      crt?.type
                    ).replace("${actionName}", "onSuccess"),
                    { invalidCriteriaType: crt?.type }
                  );
                }
              }

              if (
                !isExpression &&
                crt?.type === ASWorkflowActionCriteriaEnums.REGEX &&
                crt?.condition
              ) {
                const isValid = this.isValidRegex(crt?.condition);
                if (!isValid) {
                  this.addErrorMessage(
                    `/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}/criteria/${index}/condition`,
                    ERROR_MESSAGES.INVALID_REG_EX.replace(
                      "${regex}",
                      crt?.condition
                    ).replace("${objectType}", "onSuccess"),
                    { invalidRegex: crt?.condition }
                  );
                }
              }

              if (
                !isExpression &&
                crt?.type === ASWorkflowActionCriteriaEnums.JSONPATH &&
                crt?.condition
              ) {
                const isValid = this.isJsonPathValid(crt?.condition);
                if (!isValid) {
                  this.addErrorMessage(
                    `/workflows/0/steps/${stepIndex}/onSuccess/${successIndex}/criteria/${index}/condition`,
                    ERROR_MESSAGES.INVALID_JSON_PATH.replace(
                      "${jsonpath}",
                      crt?.condition
                    ).replace("${objectType}", "onSuccess"),
                    { invalidRegex: crt?.condition }
                  );
                }
              }

              const onSuccessCriteria = successAction.addCriteria(
                crt?.context,
                crt?.condition,
                crt?.type
              );

              if (isExpression) {
                onSuccessCriteria.setWorkflowExpression(
                  crt?.context || crt?.condition
                );
              }
            });
          }
        }
      }

      if (onFailure) {
        //if onFailure not a array. stop the loop
        const isOnFailureArray = Array.isArray(onFailure);

        if (isOnFailureArray) {
          for (const [failureIndex, failureObj] of onFailure.entries()) {
            const { name, criteria, type, stepId, retryAfter, retryLimit } =
              failureObj;

            //check circular dependency
            if (type === "goto" && stepId) {
              const isCircularDependency = this.checkCircularDependency(
                steps,
                workflowStep.getStepId(),
                stepId,
                `/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}`,
                "onFailure"
              );

              const isStepIdValid = this.validateNextStepIdSuccessAndFailure(
                stepId,
                steps,
                `/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}/stepId`,
                workflowStep.getStepId(),
                "onFailure"
              );

              if (isCircularDependency || !isStepIdValid) {
                continue;
              }
            }
            const failureAction = workflowStep.addWorkflowAction(
              "FAILURE_ACTION",
              type,
              stepId
            );
            failureAction.setName(name);
            if (failureAction instanceof ASWorkflowFailureAction) {
              failureAction.setRetryLimit(retryLimit);
              failureAction.setRetryAfter(retryAfter);
            }

            if (!Array.isArray(criteria)) {
              continue;
            }

            criteria.forEach((crt: any, index: number) => {
              let isExpression = true;
              if (crt?.context || crt?.condition) {
                const exprResult = ASWorkflowExpression.isArazzoExpression(
                  crt?.context || crt?.condition,
                  ASWorkflowContextType.ON_FAILURE
                );

                if (
                  typeof exprResult === "object" &&
                  exprResult.success === false
                ) {
                  isExpression = false;
                } else if (typeof exprResult === "boolean") {
                  isExpression = exprResult;
                }
              }

              if (!isExpression) {
                this.addErrorMessage(
                  `/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}/criteria/${index}`,
                  ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace(
                    "${input}",
                    crt?.context || crt?.condition
                  ).replace("${object}", "onFailure"),
                  { inValidCriteriaContext: crt?.context || crt?.condition }
                );
              }

              if (crt?.type && !isExpression) {
                if (
                  crt?.type !== ASWorkflowActionCriteriaEnums.JSONPATH &&
                  crt?.type !== ASWorkflowActionCriteriaEnums.REGEX
                ) {
                  this.addErrorMessage(
                    `/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}/criteria/${index}`,
                    ERROR_MESSAGES.INVALID_CRITERIA_TYPE.replace(
                      "${type}",
                      crt?.type
                    ).replace("${actionName}", "onFailure"),
                    { invalidCriteriaType: crt?.type }
                  );
                }
              }
              if (
                !isExpression &&
                crt?.type === ASWorkflowActionCriteriaEnums.REGEX &&
                crt?.condition
              ) {
                const isValid = this.isValidRegex(crt?.condition);
                if (!isValid) {
                  this.addErrorMessage(
                    `/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}/criteria/${index}/condition`,
                    ERROR_MESSAGES.INVALID_REG_EX.replace(
                      "${regex}",
                      crt?.condition
                    ).replace("${objectType}", "onFailure"),
                    { invalidRegex: crt?.condition }
                  );
                }
              }

              if (
                !isExpression &&
                crt?.type === ASWorkflowActionCriteriaEnums.JSONPATH &&
                crt?.condition
              ) {
                const isValid = this.isJsonPathValid(crt?.condition);
                if (!isValid) {
                  this.addErrorMessage(
                    `/workflows/0/steps/${stepIndex}/onFailure/${failureIndex}/criteria/${index}/condition`,
                    ERROR_MESSAGES.INVALID_JSON_PATH.replace(
                      "${jsonpath}",
                      crt?.condition
                    ).replace("${objectType}", "onFailure"),
                    { invalidRegex: crt?.condition }
                  );
                }
              }
              const onFailureCriteria = failureAction.addCriteria(
                crt?.context,
                crt?.condition,
                crt?.type
              );

              if (isExpression) {
                onFailureCriteria.setWorkflowExpression(
                  crt?.context || crt?.condition
                );
              }
            });
          }
        }
      }

      if (outputs) {
        const asOutput = new ASOutput();
        Object.keys(outputs).forEach((key) => {
          const outputParaString = outputs[key];
          const splittedOutputValues = this.splitOutputInfo(outputParaString);
          const splitDataArr = splittedOutputValues?.values;
          const outputPath = `/workflows/0/steps/${stepIndex}/outputs/${key}`;

          let isExpression = true;
          const exprResult = ASWorkflowExpression.isArazzoExpression(
            outputParaString,
            ASWorkflowContextType.OUTPUTS
          );

          if (typeof exprResult === "object" && exprResult.success === false) {
            isExpression = false;
          } else if (typeof exprResult === "boolean") {
            isExpression = exprResult;
          }

          if (!isExpression) {
            this.addErrorMessage(
              outputPath,
              ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace(
                "${input}",
                outputParaString
              ).replace("${object}", stepId),
              { invalidOutput: outputParaString }
            );
            this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
            return;
          }

          if (!isExpression && !splitDataArr) {
            this.addErrorMessage(
              outputPath,
              ERROR_MESSAGES.INVALID_STEP_OUTPUT_FORMAT.replace(
                "${output}",
                outputParaString
              ).replace("${stepId}", stepId),
              { invalidOutput: outputParaString }
            );
            this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
            return;
          }

          if (isExpression && isJsonataExpression(outputParaString)) {
            const foundedStepReferences =
              this.findStepReferencesInExpression(outputParaString);
            foundedStepReferences.forEach((reference) => {
              const {status} = this.validateStepReference(
                reference,
                outputPath,
                key,
                stepId,
                "step output"
              );

              if(!status){
                this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
              }
            });

            const foundedInputReferences =
              this.findInputsInString(outputParaString);
            foundedInputReferences.forEach((reference) => {
              const isExist = this.workflow
                .getInputs()
                .find((input) => input.getName() === reference);
              if (!isExist) {
                this.addErrorMessage(
                  outputPath,
                  ERROR_MESSAGES.WORKFLOW_STEP_OUTPUT_INPUT_REF_EXPR_INVALID.replace(
                    "${reference}",
                    reference
                  )
                    .replace("${stepId}", stepId)
                    .replace("${key}", key),
                  { invalidOutput: outputParaString }
                );
                this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
              }
            });
          }

          const outputIn =
            splitDataArr && splitDataArr.length > 0 ? splitDataArr[0] : "";
          const inType =
            splitDataArr && splitDataArr.length > 0
              ? (splitDataArr[1] as INTypesEnums)
              : INTypesEnums.EXPRESSION;
          const objRef =
            splitDataArr && splitDataArr.length > 0 ? splitDataArr[2] : "";
          const isObjectRefJsonPathModifier =
            objRef.startsWith("{") && objRef.endsWith("}");

          let value = "";
          if (!objRef) {
            value = outputIn;
          } else if (isObjectRefJsonPathModifier) {
            value = `${objRef}`;
          } else if (
            (splittedOutputValues &&
              splittedOutputValues.type === "jsonPointer") ||
            (splittedOutputValues &&
              splittedOutputValues.arrayIndexElementFound)
          ) {
            value = `${outputIn}${objRef}`;
          } else {
            value = `${outputIn}.${objRef}`;
          }

          if (!isExpression && outputIn !== "$response") {
            this.addErrorMessage(
              outputPath,
              ERROR_MESSAGES.OUTPUT_VALUE_START_ERR.replace(
                "${output}",
                outputParaString
              ).replace("${stepId}", stepId),
              { invalidOutput: outputParaString }
            );
            this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
            return;
          }

          const validInTypes = Object.values(INTypesEnums);
          if (!isExpression && !validInTypes.includes(inType)) {
            this.addErrorMessage(
              `/workflows/0/steps/${stepIndex}/outputs/${key}`,
              ERROR_MESSAGES.INVALID_IN_TYPE.replace(
                "${output}",
                outputParaString
              )
                .replace("${stepId}", stepId)
                .replace("${allowedTypes}", JSON.stringify(validInTypes)),
              { invalidOutput: outputParaString }
            );
            this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
            return;
          }

          // Validate path against schema if it's a $response.body reference
          // Commenting out the validation against JSON Pointer or JSONPath because we need to handle it using a warning.
          // The current error validations are triggering unwanted errors, so we are temporarily commenting this out
          // until we come up with a proper warning-based solution.
          // if (
          //   outputParaString.startsWith("$response.body.") ||
          //   outputParaString.startsWith("$response.body#/")
          // ) {
          //   // let pathToValidate = "";
          //   // let notation: "dot" | "jsonPointer" = "dot";
          //   // let isArrayAccess = false;

          //   if (outputParaString.startsWith("$response.body.")) {
          //     // Extract path after $response.body.
          //     // pathToValidate = outputParaString.substring(
          //     //   "$response.body.".length
          //     // );
          //     // notation = "dot";
          //     // // Check if path includes array access like [0], [1], etc.
          //     // isArrayAccess = /\[\d+\]/.test(pathToValidate);
          //   } else if (outputParaString.startsWith("$response.body#/")) {
          //     // Extract path after $response.body#/
          //     // pathToValidate = outputParaString.substring(
          //     //   "$response.body#/".length
          //     // );
          //     // notation = "jsonPointer";
          //     // isArrayAccess = false;
          //   }

          //   // Only validate if we have a path to check and API responses
          //   // if (pathToValidate && Object.keys(apiResponses).length > 0) {
          //   //   const responseArray: ASResponse[] = Object.keys(apiResponses).map(
          //   //     (statusCode) => {
          //   //       const response = new ASResponse();
          //   //       response.setCode(statusCode === "default" ? "0" : statusCode);
          //   //       response.setSchema(
          //   //         apiResponses[statusCode] as ASConfigObject
          //   //       );
          //   //       return response;
          //   //     }
          //   //   );

          //   //   const pathIsAvailable = this.checkPathAvailable(
          //   //     responseArray,
          //   //     pathToValidate,
          //   //     notation,
          //   //     isArrayAccess
          //   //   );

          //   //   if (!pathIsAvailable) {
          //   //     this.addErrorMessage(
          //   //       `/workflows/0/steps/${stepIndex}/outputs/${key}`,
          //   //       ERROR_MESSAGES.WF_OUTPUT_PATH_INVALID.replace(
          //   //         "${output}",
          //   //         outputParaString
          //   //       ).replace("${path}", pathToValidate),
          //   //       { invalidPath: pathToValidate }
          //   //     );
          //   //     this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
          //   //     return;
          //   //   }
          //   // }
          // }

          const outputParameter = asOutput.addOutputParameter(
            key,
            inType,
            value
          );

          if (isExpression) {
            outputParameter.setWorkflowExpression(outputParaString);
          }

          if (operationPath || operationId) {
            const successSchema = this.identifySuccessSchema(apiResponses);
            if (successSchema) {
              const outputType = this.findTypeFromJsonSchema(
                successSchema,
                inType,
                objRef ? objRef : value
              );

              outputType &&
                outputParameter.setType(ASUtils.dataTypeWrapper(outputType));
            }
          }
        });

        workflowStep.setOutput(asOutput);
      }

      //ASApi instantiation
      const asApiInstance = new ASApi();
      openApidesc && asApiInstance.setDescription(openApidesc);
      extractedOperationId &&
        asApiInstance.setOperationId(extractedOperationId);
      asApiInstance.setEndpoint(endpoint!);
      asApiInstance.setMethod(httpMethod);

      const reqBody = new ASRequest();
      requestBodyContentType && reqBody.setContentType(requestBodyContentType);
      requestBodySchema &&
        reqBody.setSchema(requestBodySchema as unknown as ASConfigObject);
      asApiInstance.setRequestBody(reqBody);

      Object.keys(apiResponses).forEach((key) => {
        const response = new ASResponse();
        let statusCode = "";
        // The B/E service only accepts numbers. Because of this, when we get statusCode as default, we set it to 0.
        if (key === "default") {
          statusCode = "0";
        } else {
          statusCode = key;
        }
        response.setCode(statusCode);
        response.setSchema(apiResponses[key] as ASConfigObject);
        asApiInstance.setResponses(response);
      });

      const asServiceInstance = new ASService();
      apiServiceName &&
        asServiceInstance.setName(ASUtils.toCamelCase(apiServiceName));
      asServiceInstance.setBaseUrl(baseUrl);
      asApiInstance.setParent(asServiceInstance);
      workflowStep.setApi(asApiInstance);

      //if requestBody available, then we are converting requestBody to step parameter
      //new logic to handle all cases in requestBody
      if (requestBody) {
        if (requestBody?.contentType) {
          workflowStep.addInputParameter(
            "Content-Type",
            "header",
            requestBody?.contentType
          );
        }

        if (requestBody?.payload) {
          let payload = requestBody.payload;

          if (
            requestBody?.contentType === "application/x-www-form-urlencoded" &&
            typeof payload === "string"
          ) {
            // ✅ Parse the URL-encoded string
            const params = new URLSearchParams(payload);
            // ✅ Iterate over key-value pairs and add them as input parameters
            params.forEach((value, key) => {
              workflowStep.addInputParameter(key, "body", value);
            });
          } else if (typeof payload === "string" && payload.startsWith("$")) {
            const valueParts = this.extractPartsRequestParts(payload);
            let parameterName = "";
            let parameterDataType;
            const parameterValue = payload;

            let isExpression = true;

            if (parameterValue) {
              const exprResult = ASWorkflowExpression.isArazzoExpression(
                parameterValue,
                ASWorkflowContextType.PARAMETERS
              );

              if (
                typeof exprResult === "object" &&
                exprResult.success === false
              ) {
                isExpression = false;
              } else if (typeof exprResult === "boolean") {
                isExpression = exprResult;
              }
            }

            if (!isExpression) {
              this.addErrorMessage(
                `/workflows/0/steps/${stepIndex}/requestBody/payload`,
                ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace(
                  "${input}",
                  payload
                ).replace("${object}", stepId),
                { invalidParameter: payload }
              );
            }

            if (valueParts[0] === "inputs") {
              parameterName = valueParts[1];
              const inputData = this.workflow
                .getInputs()
                .find((input) => input.getName() === valueParts[1]);

              if (isExpression && !inputData) {
                this.addErrorMessage(
                  `/workflows/0/steps/${stepIndex}/requestBody/payload`,
                  ERROR_MESSAGES.WORKFLOW_REQ_BODY_INPUT_REF_INVALID.replace(
                    "${parameter}",
                    payload
                  ).replace("${stepId}", stepId),
                  { invalidParameter: payload }
                );
              }

              if (inputData) {
                parameterDataType = inputData.getType() as ASDataTypes;
              }
            } else if (isExpression && valueParts[0] === "steps") {
              this.validateStepReference(
                parameterValue,
                `/workflows/0/steps/${stepIndex}/requestBody/payload`,
                payload,
                stepId,
                ASValidationContextType.REQUEST_BODY
              );
              //get data type
            } else {
              return;
            }
            const parameterInstance = workflowStep.addInputParameter(
              parameterName,
              "body",
              parameterValue
            );
            if (parameterDataType) {
              parameterInstance.setType(parameterDataType);
            }

            if (isExpression) {
              parameterInstance.setWorkflowExpression(parameterValue);
            }
          } else {
            payload =
              typeof requestBody.payload === "string" &&
              requestBody?.payload?.startsWith("{")
                ? this.isMultiline(requestBody.payload)
                  ? JSON.parse(requestBody.payload.trim())
                  : JSON.parse(requestBody.payload)
                : requestBody.payload;

            const replacements = requestBody?.replacements;
            if (replacements) {
              if (Array.isArray(replacements)) {
                const patchArr = replacements
                  .filter((replace, index) => {
                    // Check if the target is a valid JSONPath expression
                    const target = replace?.target;

                    let isExpression = true;

                    if (target) {
                      const exprResult =
                        ASWorkflowExpression.isArazzoExpression(
                          target,
                          ASWorkflowContextType.PARAMETERS
                        );
                      if (
                        typeof exprResult === "object" &&
                        exprResult.success === false
                      ) {
                        isExpression = false;
                      } else if (typeof exprResult === "boolean") {
                        isExpression = exprResult;
                      }
                    }

                    if (!isExpression) {
                      this.addErrorMessage(
                        `/workflows/0/steps/${stepIndex}/requestBody/replacements/${index}`,
                        ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace(
                          "${input}",
                          target
                        ).replace("${object}", stepId),
                        { invalidParameter: target }
                      );
                    }

                    // If target contains '.' or '[', it likely means it's a JSONPath expression
                    const isJsonPath =
                      target &&
                      (target.includes(".") || target.includes("[*]"));

                    if (isJsonPath) {
                      this.addErrorMessage(
                        `/workflows/0/steps/${stepIndex}/requestBody/replacements/${index}`,
                        ERROR_MESSAGES.INVALID_REPLACE_TARGET.replace(
                          "${target}",
                          target
                        ),
                        { invalidFormat: "target" }
                      );
                    }

                    // If it's a JSONPath, do not include it in the patch array
                    return !isJsonPath;
                  })
                  .map((replace) => ({
                    op: "replace",
                    path: replace?.target,
                    value: replace?.value,
                  }));

                if (patchArr.length > 0) {
                  const patched = applyPatch(
                    payload,
                    JSON.parse(JSON.stringify(patchArr)) // To prevent mutation of patchArr
                  ).newDocument;
                  payload = patched;
                }
              }
            }

            if (typeof payload === "object" && payload !== null) {
              const processPayload = (data: any, parentKey = "") => {
                if (Array.isArray(data)) {
                  data.forEach((element, index) => {
                    const fullKey = parentKey
                      ? `${parentKey}[${index}]`
                      : `[${index}]`;
                    const parameterValue = this.processValue(element); // Extract value into a variable
                    let isExpression = true;

                    if (
                      parameterValue &&
                      typeof parameterValue === "string" &&
                      parameterValue !== null
                    ) {
                      const exprResult =
                        ASWorkflowExpression.isArazzoExpression(
                          parameterValue,
                          ASWorkflowContextType.PARAMETERS
                        );

                      if (
                        typeof exprResult === "object" &&
                        exprResult.success === false
                      ) {
                        isExpression = false;
                      } else if (typeof exprResult === "boolean") {
                        isExpression = exprResult;
                      }
                    }

                    if (!isExpression) {
                      this.addErrorMessage(
                        `/workflows/0/steps/${stepIndex}/requestBody/payload`,
                        ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace(
                          "${input}",
                          parameterValue
                        ).replace("${object}", stepId),
                        { invalidParameter: parameterValue }
                      );
                    }

                    let parameterType = "";
                    if (typeof element === "object" && element !== null) {
                      processPayload(element, fullKey);
                    } else {
                      const valueParts =
                        this.extractPartsRequestParts(parameterValue);
                      if (valueParts[0] === "inputs") {
                        const inputData = this.workflow
                          .getInputs()
                          .find((input) => input.getName() === valueParts[1]);

                        if (isExpression && !inputData) {
                          this.addErrorMessage(
                            `/workflows/0/steps/${stepIndex}/requestBody/payload`,
                            ERROR_MESSAGES.WORKFLOW_REQ_BODY_INPUT_REF_INVALID.replace(
                              "${parameter}",
                              parameterValue
                            ).replace("${stepId}", stepId),
                            { invalidParameter: parameterValue }
                          );
                        }

                        if (inputData) {
                          parameterType = inputData.getType() as ASDataTypes;
                        }
                      } else if (valueParts[0] === "steps") {
                        const isValidReference = this.validateStepReference(
                          parameterValue,
                          `/workflows/0/steps/${stepIndex}/requestBody/payload`,
                          "",
                          stepId,
                          ASValidationContextType.REQUEST_BODY
                        );

                        if (
                          isValidReference.status &&
                          isValidReference.outputDataType
                        ) {
                          parameterType = isValidReference.outputDataType;
                        }
                      } else {
                        parameterType = this.identifyType(parameterValue);
                      }
                      const parameterInstance = workflowStep.addInputParameter(
                        fullKey,
                        "body",
                        parameterValue
                      );

                      if (parameterType) {
                        parameterInstance.setType(parameterType as ASDataTypes);
                      }

                      if (isExpression) {
                        parameterInstance.setWorkflowExpression(parameterValue);
                      }
                    }
                  });
                } else {
                  Object.keys(data).forEach((key) => {
                    const fullKey = parentKey ? `${parentKey}.${key}` : key;
                    const parameterValue = this.processValue(data[key]); // Extract value into a variable

                    let isExpression = true;

                    if (
                      parameterValue &&
                      typeof parameterValue === "string" &&
                      parameterValue !== null
                    ) {
                      const exprResult =
                        ASWorkflowExpression.isArazzoExpression(
                          parameterValue,
                          ASWorkflowContextType.PARAMETERS
                        );
                      if (
                        typeof exprResult === "object" &&
                        exprResult.success === false
                      ) {
                        isExpression = false;
                      } else if (typeof exprResult === "boolean") {
                        isExpression = exprResult;
                      }
                    }

                    if (!isExpression) {
                      this.addErrorMessage(
                        `/workflows/0/steps/${stepIndex}/requestBody/payload/${key}`,
                        ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace(
                          "${input}",
                          parameterValue
                        ).replace("${object}", stepId),
                        { invalidParameter: parameterValue }
                      );
                    }

                    let parameterType;
                    if (typeof data[key] === "object" && data[key] !== null) {
                      processPayload(data[key], fullKey);
                    } else {
                      const valueParts =
                        this.extractPartsRequestParts(parameterValue);
                      if (valueParts[0] === "inputs") {
                        const inputData = this.workflow
                          .getInputs()
                          .find((input) => input.getName() === valueParts[1]);

                        if (isExpression && !inputData) {
                          this.addErrorMessage(
                            `/workflows/0/steps/${stepIndex}/requestBody/payload/${key}`,
                            ERROR_MESSAGES.WORKFLOW_REQ_BODY_INPUT_REF_INVALID.replace(
                              "${parameter}",
                              parameterValue
                            ).replace("${stepId}", stepId),
                            { invalidParameter: parameterValue }
                          );
                        }

                        if (inputData) {
                          parameterType = inputData.getType();
                        }
                      } else if (valueParts[0] === "steps") {
                        const isValidReference = this.validateStepReference(
                          parameterValue,
                          `/workflows/0/steps/${stepIndex}/requestBody/payload/${key}`,
                          key,
                          stepId,
                          "requestBody"
                        );
                        if (
                          isValidReference.status &&
                          isValidReference.outputDataType
                        ) {
                          parameterType =
                            isValidReference.outputDataType as ASDataTypes;
                        }
                      } else {
                        parameterType = this.identifyType(parameterValue);
                      }

                      const parameterInstance = workflowStep.addInputParameter(
                        fullKey,
                        "body",
                        parameterValue
                      );

                      if (parameterType) {
                        parameterInstance.setType(parameterType as ASDataTypes);
                      }

                      if (isExpression) {
                        parameterInstance.setWorkflowExpression(parameterValue);
                      }
                    }
                  });
                }
              };

              // Start processing with your payload
              processPayload(payload);
            } else {
              this.addErrorMessage(
                `/workflows/0/steps/${stepIndex}/requestBody/payload`,
                "Unexpected requestBody payload format detected. Please ensure the requestBody follows the acceptable structure like JSON",
                { invalidFormat: "requestBody" }
              );
            }
          }
        }
      }

      //this code part implemented for check all path params are defined under parameters or not
      this.checkAllPathParamsAreDefined(
        endpoint!,
        stepIndex,
        workflowStep,
        parameters
      );
    }
  }

  private validateStepReference(
    value: string,
    path: string,
    key: string,
    stepId: string,
    objectType: string
  ) {
    const isValidReference = this.isValidStepReference(value);

    if (!isValidReference) {
      this.addErrorMessage(
        path,
        ERROR_MESSAGES.INVALID_STEP_REF_FORMAT.replace("${output}", value)
          .replace("${stepId}", stepId)
          .replace("${object}", objectType),
        { invalidStepReference: value }
      );
      return { status: false, outputDataType: "string" };
    } else {
      const extractedData = ASUtils.extractStepOutputReference(
        value as string
      )!;

      const stepIdRef = extractedData.stepId;
      const outputParameterName = extractedData.variable;

      const step = this.workflow
        .getWorkflowSteps()
        .find((step) => step.getStepId() === stepIdRef);

      if (!step) {
        if (
          stepId === ASValidationContextType.WORKFLOW_OUTPUT &&
          objectType === ASValidationContextType.WORKFLOW_OUTPUT_DISPLAY
        ) {
          this.addErrorMessage(
            path,
            ERROR_MESSAGES.WORKFLOW_OUTPUT_STEP_REF_ERR.replace(
              "${reference}",
              value
            ).replace("${key}", key),
            { invalidStepReference: value }
          );
        } else {
          this.addErrorMessage(
            path,
            ERROR_MESSAGES.STEP_REFERENCE_INVALID.replace("${reference}", value)
              .replace("${stepId}", stepId)
              .replace("${type}", objectType)
              .replace(
                "${key}",
                objectType === "requestBody" ? "" : `under '${key}'`
              )
              .replace("${stepIdOrOutput}", "step name")
              .replace("${stepIdOrOutput}", "step name"),
            { invalidStepReference: value }
          );
        }
        return { status: false, outputDataType: "string" };
      } else {
        const stepOutputs = step.getOutput();
        const stepOutputData = stepOutputs
          .getParameters()
          .find((para) => para.getName() === outputParameterName);
        if (!stepOutputData) {
          if (
            stepId === ASValidationContextType.WORKFLOW_OUTPUT &&
            objectType === ASValidationContextType.WORKFLOW_OUTPUT_DISPLAY
          ) {
            this.addErrorMessage(
              path,
              ERROR_MESSAGES.WORKFLOW_OUTPUT_STEP_REF_ERR.replace(
                "${reference}",
                value
              )
                .replace("${key}", key)
                .replace("name", "output")
                .replace("name", "output"),
              { invalidStepReference: value }
            );
          } else {
            this.addErrorMessage(
              path,
              ERROR_MESSAGES.STEP_REFERENCE_INVALID.replace(
                "${reference}",
                value
              )
                .replace("${stepId}", stepId)
                .replace("${type}", objectType)
                .replace(
                  "${key}",
                  objectType === "requestBody" ? "" : `under '${key}'`
                )
                .replace("${stepIdOrOutput}", "step output value")
                .replace("${stepIdOrOutput}", "step name"),
              { invalidStepReference: value }
            );
          }
          return { status: false, outputDataType: "string" };
        } else {
          // Validate path if it exists in the extracted data
          if (extractedData.path) {
            const responses = step.getApi().getResponses();
            if (responses) {
              let pathToValidate = extractedData.path;

              // Check if stepOutputData is body type and value starts with $response. or $response#
              if (
                stepOutputData.getInType() === "body" &&
                stepOutputData.getValue()
              ) {
                const outputValue = stepOutputData.getValue();
                if (
                  outputValue.startsWith("$response.") ||
                  outputValue.startsWith("$response#")
                ) {
                  // Extract the prefix ($response. or $response#)
                  const prefixMatch = outputValue.match(/^(\$response[.#])/);

                  if (prefixMatch) {
                    pathToValidate =
                      outputValue.substring(prefixMatch[0].length) +
                      extractedData.path;
                  }
                  const prefix = outputValue.startsWith("$response.")
                    ? "$response.body"
                    : "$response.body#";
                  const exprResult = ASWorkflowExpression.isArazzoExpression(
                    prefix + pathToValidate,
                    ASWorkflowContextType.OUTPUTS
                  );

                  // Handle expression validation errors
                  if (
                    typeof exprResult === "object" &&
                    exprResult.success === false
                  ) {
                    this.addErrorMessage(
                      path,
                      ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace(
                        "${input}",
                        pathToValidate
                      ).replace("${object}", objectType),
                      {
                        invalidStepReference: value,
                        expressionError: exprResult.error || "",
                      }
                    );
                    return { status: false, outputDataType: "string" };
                  }
                }
              }

              const pathIsAvailable = this.checkPathAvailable(
                responses,
                pathToValidate,
                extractedData.notation,
                extractedData.variablesTypeIsArray
              );

              if (!pathIsAvailable) {
                this.addErrorMessage(
                  path,
                  ERROR_MESSAGES.WF_OUTPUT_PATH_INVALID?.replace(
                    "${output}",
                    value
                  )?.replace("${path}", extractedData.path) ||
                    `Invalid path '${extractedData.path}' in step reference '${value}' for ${objectType}`,
                  {
                    invalidStepReference: value,
                    invalidPath: extractedData.path,
                  }
                );
                return { status: false, outputDataType: "string" };
              }
            }
          }

          //get step output data type from instance
          return {
            status: true,
            outputDataType: stepOutputData.getType() as ASDataTypes,
          };
        }
      }
    }
  }
  //to check given regex is valid or not
  private isValidRegex(pattern: string): boolean {
    try {
      if (pattern.startsWith("$")) {
        return false;
      }

      new RegExp(pattern);
      return true;
    } catch (error) {
      return false;
    }
  }

  private isJsonPathValid(path: string): boolean {
    if (/\.?count\s*\(\s*[^)]*\s*\)/.test(path)) {
      // Not supporting the count
      return false;
    }
    try {
      const { query } = require("jsonpath-rfc9535");
      query({}, path);
      return true;
    } catch (err) {
      return false;
    }
  }

  private checkAllPathParamsAreDefined(
    url: string,
    stepIndex: number,
    step: ASWorkflowStep,
    parameterObj: any
  ) {
    // Regular expression to match path parameters in curly braces
    const regex = /{([^}]+)}/g;
    const matches: string[] = [];
    let match;

    // Loop through all matches in the URL
    while ((match = regex.exec(url)) !== null) {
      // The match[1] is the content inside the curly braces (the path parameter)
      matches.push(match[1]);
    }

    //filter all path params
    const parameters: ASParameter[] = step
      .getParameters()
      .filter((parameter) => parameter.getInType() === INTypesEnums.PATH);

    for (const path of matches) {
      const isExist = parameters.find((param) => param.getName() === path);

      if (!isExist) {
        this.addErrorMessage(
          `/workflows/0/steps/${stepIndex}${
            parameterObj ? "/parameters" : "/stepId"
          }`,
          ERROR_MESSAGES.PLEASE_DEFINE_PATH_PARAMETER.replace(
            "${endpoint}",
            url
          ).replace("${stepId}", step.getStepId())
        );
      }
    }
  }

  private isPathParameterExist(url: string, value: string): boolean {
    // Regular expression to match path parameters inside curly braces
    const regex = /{([^}]+)}/g;
    let match;

    // Loop through all matches (path parameters) in the URL
    while ((match = regex.exec(url)) !== null) {
      const paramName = match[1]; // The parameter name inside curly braces
      if (paramName === value) {
        return true; // If we find a match, return true
      }
    }

    return false; // If no match is found, return false
  }

  private validateNextStepIdSuccessAndFailure(
    stepId: string,
    steps: any[],
    path: string,
    originalStepId: string,
    objectType: string
  ) {
    const isStepIdExist = steps.find((step) => step.stepId === stepId);
    if (!isStepIdExist) {
      this.addErrorMessage(
        path,
        ERROR_MESSAGES.INVALID_STEP_ID_IN_SUCCESS_FAILURE_OBJ.replace(
          "${stepId}",
          stepId
        )
          .replace("${objectType}", objectType)
          .replace("${originalStep}", originalStepId)
      );
      return false;
    }

    return true;
  }

  private processValue(value: any): any {
    if (
      typeof value === "string" &&
      value.startsWith("{") &&
      value.endsWith("}")
    ) {
      return value.slice(1, -1); // Remove only the first `{` and the last `}`
    }
    return value; // Return the original value if conditions don't match
  }

  private isStepReferencesExists(value: string): string | null {
    const match = value.match(/\$steps\.[\w.-]+/);
    return match ? match[0] : null;
  }

  private isMultiline(value: any) {
    return typeof value === "string" && value.includes("\n");
  }

  private validateWorkflowOutputs(
    specification: any,
    invalidSteps?: string[]
  ) {
    if (!specification?.workflows?.length) {
      return;
    }

    const {
      workflows: [{ outputs, steps }],
    } = specification;

    if (!steps || !outputs) {
      return;
    }

    Object.entries(outputs).forEach(([key, value]) => {
      this.validateSingleWorkflowOutput(key, value as string, invalidSteps);
    });
  }

  /**
   * Validates a single workflow output entry
   * @param key The output key
   * @param value The output value/expression
   * @param invalidSteps Optional list of invalid step IDs to skip
   */
  private validateSingleWorkflowOutput(
    key: string,
    value: string,
    invalidSteps?: string[]
  ) {
    const outputPath = `/workflows/0/outputs/${key}`;

    // Validate the expression syntax
    const expressionValidation = this.validateExpressionSyntax(value);
    if (!expressionValidation.isValid) {
      this.addErrorMessage(
        outputPath,
        ERROR_MESSAGES.INVALID_RUNTIME_EXPRESSION_VALUE.replace(
          "${input}",
          value
        ).replace("${object}", "workflow-output"),
        { invalidOutput: value }
      );
      return;
    }

    const isJsonata = isJsonataExpression(value);

    if (isJsonata) {
      const stepReferences = this.findStepReferencesInExpression(value);
      stepReferences.forEach((reference) => {
        const extractedData = ASUtils.extractStepOutputReference(reference);
        this.validateStepOutputReference(
          reference,
          outputPath,
          key,
          extractedData,
          []
        );
      });
    } else {
      const extractedData = ASUtils.extractStepOutputReference(value);

      // Handle step references (both simple and complex)
      if (extractedData) {
        if (
          !this.validateStepOutputReference(
            value,
            outputPath,
            key,
            extractedData,
            invalidSteps
          )
        ) {
          return; // Validation failed, error already added
        }
      }
    }

    // Create the workflow output if no errors
    this.createWorkflowOutput(key, value);
  }

  private findStepReferencesInExpression(expression: string): string[] {
    const regex = /\$steps\.[^.]+\.outputs\.[\w-]+/g;

    const matches = expression.match(regex) || [];

    return matches;
  }

  /**
   * Validates expression syntax and returns validation result
   * @param value The expression to validate
   * @returns Object with validation status and optional error message
   */
  private validateExpressionSyntax(value: string): {
    isValid: boolean;
    error?: string;
  } {
    if (!value) {
      return { isValid: true };
    }

    const exprResult = ASWorkflowExpression.isArazzoExpression(
      value,
      ASWorkflowContextType.PARAMETERS
    );
    if (typeof exprResult === "object" && exprResult.success === false) {
      return { isValid: false, error: exprResult.error || "" };
    }

    return { isValid: true };
  }

  /**
   * Validates step output references in workflow outputs
   * @param value The output value containing step reference
   * @param outputPath The JSON path for error reporting
   * @param key The output key
   * @param extractedData Parsed step reference data
   * @param invalidSteps Optional list of invalid step IDs
   * @returns true if validation passes, false otherwise
   */
  private validateStepOutputReference(
    value: string,
    outputPath: string,
    key: string,
    extractedData: any,
    invalidSteps?: string[]
  ): boolean {
    const { stepsPrefix, stepId } = extractedData;
    // Validate step prefix
    if (stepsPrefix !== "$steps") {
      this.addErrorMessage(
        outputPath,
        ERROR_MESSAGES.WF_OUTPUT_STEP_INVALID.replace("${value}", value),
        { invalidOutput: value }
      );
      return false;
    }

    // Skip validation if step is in invalid steps list
    if (invalidSteps?.includes(stepId)) {
      return false;
    }

    // Skip if already marked as invalid
    if (this.invalidStepOutputs.includes(value)) {
      return false;
    }

    // Use validateStepReference for comprehensive validation
    const stepReferenceValidation = this.validateStepReference(
      value,
      outputPath,
      key,
      ASValidationContextType.WORKFLOW_OUTPUT,
      ASValidationContextType.WORKFLOW_OUTPUT_DISPLAY
    );
    return stepReferenceValidation.status;
  }

  /**
   * Creates a workflow output if no validation errors exist
   * @param key The output key
   * @param value The output value/expression
   */
  private createWorkflowOutput(key: string, value: string) {
    if (this.errors.length === 0) {
      this.workflow.addOutput(key, value);
    }
  }

  private checkPathAvailable(
    responses: ASResponse[],
    path: string,
    notation: "dot" | "jsonPointer",
    isArrayAccess: boolean
  ): boolean {
    for (const res of responses) {
      const resObject = res.getSchema() as any;
      if (!resObject?.content) continue;

      const schema = resObject.content["application/json"]?.schema;
      if (!schema) continue;

      if (notation === "jsonPointer") {
        if (this.validateJsonPointerAgainstSchema(schema, path)) {
          return true;
        }
        continue;
      }

      // notation is "dot"
      const effectiveSchema =
        isArrayAccess && schema.type === "array" ? schema.items : schema;

      if (this.isSchemaPathAvailable(effectiveSchema, path, notation)) {
        return true;
      }
    }

    return false;
  }

  private validateJsonPointerAgainstSchema(schema: any, pointer: any) {
    // Split path by '/'
    const parts = pointer.split("/").filter(Boolean); // remove empty parts from leading slash

    let currentSchema = schema;

    for (const part of parts) {
      if (!currentSchema) return false;

      if (currentSchema.type === "object") {
        // Expect part to be a property name
        if (
          !currentSchema.properties ||
          !Object.prototype.hasOwnProperty.call(currentSchema.properties, part)
        ) {
          return false; // property doesn't exist
        }
        currentSchema = currentSchema.properties[part];
      } else if (currentSchema.type === "array") {
        // Expect part to be an index number (JSON Pointer uses string index)
        if (!/^\d+$/.test(part)) {
          return false; // array index must be a number string
        }
        currentSchema = currentSchema.items;
      } else {
        // current schema type is neither object nor array, cannot go deeper
        return false;
      }
    }

    return true; // all parts resolved successfully
  }

  private validateWorkflowInputs(specification: any) {
    if (!specification?.workflows?.length) {
      return;
    }

    const {
      workflows: [{ inputs }],
    } = specification;

    if (inputs) {
      if (ASUtils.isEmpty(inputs)) {
        return;
      }
      if (inputs?.type && inputs.type !== JSON_SCHEMA_TYPE.OBJECT) {
        this.addErrorMessage(
          "/workflows/0/inputs",
          ERROR_MESSAGES.INPUT_DECLARED_IN_OBJ,
          { invalidType: "inputs" }
        );
      } else {
        if (inputs?.properties) {
          const requiredFields: string[] = inputs?.required;
          const propertyList = Object.keys(inputs.properties);

          for (const property of propertyList) {
            let propertyType = inputs?.properties[property]["type"];
            const xMetaData = inputs?.properties[property]["x-metadata"];
            const description = inputs?.properties[property]["description"];

            const isInputArrayOrObject =
              propertyType === JSON_SCHEMA_TYPE.OBJECT ||
              propertyType === JSON_SCHEMA_TYPE.ARRAY;
            let schemaObj = {};

            if (isInputArrayOrObject) {
              schemaObj = inputs?.properties[property];
            } else if (propertyType === undefined) {
              const obj = inputs?.properties[property];
              if (
                obj.hasOwnProperty("oneOf") ||
                obj.hasOwnProperty("allOf") ||
                obj.hasOwnProperty("anyOf")
              ) {
                schemaObj = obj;
                const type = ASUtils.determineTypeForCombinator(obj);
                propertyType = type;
              } else {
                //commented this line because arazzo validation schema already validating this, we don't need custom validations
                // this.addErrorMessage(
                //   `/workflows/0/inputs/properties/${property}/type`,
                //   ERROR_MESSAGES.MISSING_INPUT_TYPE.replace(
                //     "${input}",
                //     property
                //   ),
                //   { invalidInput: property }
                // );
                continue;
              }
            }

            if (
              !Object.values(ASWorkflowInputTypes).includes(
                propertyType as ASWorkflowInputTypes
              )
            ) {
              continue;
            } else {
              const workflowInput = this.workflow.addInputs(
                property,
                propertyType,
                xMetaData?.value,
                schemaObj
              );
              workflowInput.setDescription(description);

              if (requiredFields?.includes(property)) {
                workflowInput.setRequired(true);
              }
            }
          }
        }
      }
    }
  }

  private isSchemaPathAvailable(
    schema: any,
    relativePath: string,
    notation: "dot" | "jsonPointer"
  ): boolean {
    if (!relativePath) return false;

    const pathParts =
      notation === "jsonPointer"
        ? relativePath.split("/").filter(Boolean)
        : relativePath.replace(/\[(\d+)\]/g, ".$1").split(".");

    let current = schema;

    for (const key of pathParts) {
      if (!current || typeof current !== "object") return false;

      // Handle allOf by merging schemas
      if (current.allOf) {
        let found = false;
        for (const subschema of current.allOf) {
          const result = this.getSchemaFromPart(subschema, key);
          if (result) {
            current = result;
            found = true;
            break;
          }
        }

        if (!found) return false;
      } else {
        const result = this.getSchemaFromPart(current, key);
        if (!result) return false;
        current = result;
      }
    }

    return true;
  }

  private getSchemaFromPart(schema: any, key: string): any {
    if (!schema || typeof schema !== "object") return undefined;

    if (schema.type === "object" && schema.properties?.[key]) {
      return schema.properties[key];
    }

    if (schema.type === "array" && !isNaN(Number(key))) {
      return schema.items;
    }

    // DO NOT fallback to schema[key] — that causes incorrect matches
    return undefined;
  }

  private checkCircularDependency(
    steps: any[],
    currentStepId: string,
    target: string,
    path: string,
    type: string
  ) {
    const targetStep = steps?.find((step) => step.stepId === target);

    if (!target) {
      this.addErrorMessage(
        path,
        ERROR_MESSAGES.INVALID_STEP_ID.replace("${objectType}", type).replace(
          "${target}",
          target
        ),
        { invalidValue: target }
      );

      return true;
    }

    const checkLoopbackOnSuccess = targetStep?.onSuccess?.find(
      (success: any) =>
        success?.type === "goto" && success?.stepId === currentStepId
    );
    const checkLoopbackOnFailure = targetStep?.onFailure?.find(
      (failure: any) =>
        failure?.type === "goto" && failure?.stepId === currentStepId
    );
    if (checkLoopbackOnSuccess || checkLoopbackOnFailure) {
      this.addErrorMessage(
        path,
        ERROR_MESSAGES.CIRCULAR_DEPENDENCY.replace("${objectType}", type)
          .replace("${stepId}", currentStepId)
          .replace("${stepId}", target)
      );
      {
        circularDependency: currentStepId;
      }
      return true;
    }

    return false;
  }

  private readSourceDescriptions(specification: any) {
    const { sourceDescriptions } = specification;

    if (!Array.isArray(sourceDescriptions)) {
      return;
    }

    for (const source of sourceDescriptions || []) {
      const { name, url, type } = source;

      if (name && url) {
        this.workflow.addSourceDescription(name, url, type);
      }
    }
  }

  private isAuthorizationWorkflow(specification: any) {
    if (!specification?.workflows?.length) {
      return;
    }

    const {
      workflows: [{ "x-isAuthorizationFlow": isAuthorizationFlow }],
    } = specification;

    this.workflow.setIsAuthorizationWorkflow(isAuthorizationFlow ?? false);
  }

  private readWorkflowInfoData(specification: any) {
    if (!specification?.workflows?.length) {
      return;
    }

    const {
      arazzo,
      workflows: [{ workflowId, description, version }],
    } = specification;

    if (!workflowId) {
      return;
    }

    if (arazzo || version) {
      this.workflow.setVersion(arazzo ?? version); // Use nullish coalescing (??)
    }
    if (description) {
      this.workflow.setDescription(description);
    }
    this.workflow.setName(workflowId);
  }

  private readArazzoInfo(specification: any) {
    if (!specification?.info) {
      return;
    }

    const {
      info: { title, summary, description, version },
    } = specification;
    const workflowInfo = new ASWorkflowInfo();
    title && workflowInfo.setTitle(title);
    summary && workflowInfo.setSummary(summary);
    description && workflowInfo.setDescription(description);
    version && workflowInfo.setVersion(version);

    this.workflow.setWorkflowInfo(workflowInfo);
  }

  //from this function we are identifying errors with have missingProperty for given properties. then get the correct objects using path
  //then we can check if user doesn't provide operationId or operationPath, user must needs to provide x-baseUr, x-serviceName and x-endpoint
  private checkErrorsHavingMissingPropertiesOf(
    propertiesToCheck: string[],
    specification: any
  ): any[] {
    const groupedErrors = new Map<string, Set<string>>(); // Store paths with their missing properties

    // Group errors by path and collect missing properties
    this.errors.forEach((error) => {
      if (error.params?.missingProperty) {
        const {
          path,
          params: { missingProperty },
        } = error;
        if (!groupedErrors.has(path)) {
          groupedErrors.set(path, new Set<string>()); // Store missing properties in a Set
        }
        groupedErrors.get(path)!.add(missingProperty);
      }
    });

    let validPaths: string[] = [];

    // Find paths where all required properties are missing
    groupedErrors.forEach((missingProperties, path) => {
      let allRequiredPropertiesPresent = true;

      // Check if all required properties exist in the Set
      propertiesToCheck.forEach((prop) => {
        if (!missingProperties.has(prop)) {
          allRequiredPropertiesPresent = false;
        }
      });

      if (allRequiredPropertiesPresent) {
        validPaths.push(path);
      }
    });

    // If all valid paths are the same, return a single path array; otherwise, return all paths
    if (validPaths.length > 1 && new Set(validPaths).size === 1) {
      validPaths = [validPaths[0]]; // All paths are the same, return one
    }

    // Fetch the correct object(s) from `specification` using the valid path(s)
    return validPaths.map((path) => ({
      path,
      object: this.getObjectByPath(specification, path),
    }));
  }

  private getObjectByPath(specification: any, path: string): any {
    const keys = path.split("/").filter(Boolean); // Convert path string into array of keys
    return keys.reduce(
      (obj, key) => (obj && obj[key] !== undefined ? obj[key] : null),
      specification
    );
  }

  private removeErrorsHavingMissingProperties(
    propertiesToRemove: string[]
  ) {
    const propertiesSet = new Set(propertiesToRemove); // O(1) lookup time

    return this.errors.filter(
      (error) =>
        !(
          error.params?.missingProperty &&
          propertiesSet.has(error.params.missingProperty)
        )
    );
  }

  private isJsonObject(content: unknown): any {
    if (typeof content === "object" && content !== null) {
      // Already a JSON object
      return content;
    }

    if (typeof content === "string") {
      try {
        // Try JSON parsing
        return JSON.parse(content);
      } catch (jsonError) {
        try {
          // Try YAML parsing
          return yaml.parse(content);
        } catch (yamlError) {
          this.addErrorMessage("", "Invalid data format", {
            InvalidFormat: "Arazzo Specification",
          });
          return false;
        }
      }
    }

    // If it's neither an object nor a string, throw an error
    throw new Error(ERROR_MESSAGES.INVALID_FILE_CONTENT_TYPE);
  }

  private hasMultipleWorkflows(specification: any) {
    if (specification.workflows && specification.workflows.length > 1) {
      this.addErrorMessage("", ERROR_MESSAGES.SUPPORT_ONLY_ONE_WORKFLOW, {
        MultipleWorkflows: specification.workflows
          .map((obj: any) => obj.workflowId)
          .join(","),
      });
      return true;
    }
    return false;
  }

  private hasWorkflowRefInSteps(specification: any) {
    if (!specification?.workflows?.length) {
      return;
    }

    const { steps } = specification.workflows[0];

    if (!steps) {
      return;
    }

    if (!Array.isArray(steps)) {
      return;
    }

    let hasInvalidStep = false;
    const stepIds: string[] = [];

    steps.forEach((step: any, index: number) => {
      if ("workflowId" in step) {
        hasInvalidStep = true;
        stepIds.push(step.stepId);
        this.addErrorMessage(
          `/workflows/0/steps/${index}/workflowId`,
          ERROR_MESSAGES.MULTI_WORKFLOW_REF.replace(
            "${stepId}",
            step.stepId || "unknown"
          ),
          { invalidProperty: step.stepId }
        );
      }
    });

    return { hasInvalidStep, stepIds };
  }

  private addErrorMessage(path: string, message: string, params?: any) {
    const normalizedMessage = upperCaseFirst(message).trim(); // Normalize message
    const normalizedPath = path.trim();

    const errObj: IArazzoError = {
      path: normalizedPath,
      message: normalizedMessage,
      params,
    };

    const isDuplicate = this.errors.some(
      (err) => err.path === normalizedPath && err.message === normalizedMessage
    );

    if (!isDuplicate) {
      this.errors.push(errObj);
    }
  }

  private async resolveSpecification(spec: any) {
    try {
      const resolvedJson = await $RefParser.dereference(spec, {
        mutateInputSchema: false,
      });
      return resolvedJson;
    } catch (error) {
      console.error("Error resolving $refs:", error);
    }
  }

  private findInputsInString(input: string) {
    const regex = /\$inputs\.(\w+)/g; // Match $inputs. followed by word characters
    let match;
    const results = [];

    // Use a loop to find all matches
    while ((match = regex.exec(input)) !== null) {
      results.push(match[1]); // Extract the value after the dot
    }

    return results;
  }

  private findTypeForStepParameters(
    parameterValue: string,
    workflow: ASWorkflow
  ) {
    const input = this.findInputsInString(parameterValue);
    if (input.length > 0) {
      const inputType = workflow
        .getInputs()
        .find((inp) => inp.getName() === input[0])
        ?.getType();
      return inputType as ASDataTypes;
    } else if (this.isValidStepReference(parameterValue)) {
      const stepDetails = this.extractStepDetails(parameterValue);
      if (stepDetails) {
        const workflowStep = workflow.getWorkflowStepById(
          stepDetails?.stepName
        );
        if (workflowStep) {
          const stepOutput = workflowStep
            ?.getOutput()
            ?.getParameters()
            ?.find(
              (outputPara) => outputPara.getName() === stepDetails.outputValue
            );
          if (stepOutput) {
            return stepOutput.getType() ? stepOutput.getType() : "string";
          }
        }
      }
    } else {
      return "string";
    }
  }

  private isValidStepReference(parameter: string) {
    const pattern =
      /^\$steps\.[a-zA-Z0-9_-]+\.outputs\.[a-zA-Z0-9_-]+(?:(?:\[[0-9]+\])?(?:\.[a-zA-Z0-9_-]+(?:\[[0-9]+\])?)*)?(?:#\/[^\s]*)?$/;
    return pattern.test(parameter);
  }

  private extractStepDetails(parameter: string) {
    const pattern = /^\$steps\.([a-zA-Z0-9_]+)\.outputs\.([a-zA-Z0-9_]+)$/;
    const match = parameter.match(pattern);

    if (match) {
      return { stepName: match[1], outputValue: match[2] };
    }
    return null; // Return null if input format is invalid
  }

  private identifySuccessSchema(apiResponses: any): any | null {
    const successCodes = Object.keys(apiResponses).filter((code) =>
      /^[23]\d\d$/.test(code)
    );
    if (successCodes.length === 0) return null; // No success or redirection responses

    // Pick the first available success/redirect response (modify logic if merging required)
    return apiResponses[successCodes[0]];
  }

  private findTypeFromJsonSchema(
    schema: any,
    section: "header" | "body" | "path" | "query" | "cookie" | "expression",
    key: string
  ): string | null {
    if (section === "header" && schema.headers) {
      const headerSchema = schema.headers[key]?.schema;
      if (headerSchema) return headerSchema.type;
    }

    if (section === "body" && schema.content) {
      for (const contentType in schema.content) {
        const contentSchema = schema.content[contentType]?.schema;
        if (!contentSchema) continue;

        // Support dot-path keys
        const path = key.split(".");
        let current = contentSchema;

        for (const part of path) {
          if (current?.type === "object" && current?.properties?.[part]) {
            current = current.properties[part];
          } else {
            return null;
          }
        }

        return current?.type ?? null;
      }
    }

    if (schema.parameters) {
      const param = schema.parameters.find(
        (p: { in: string; name: string }) => p.in === section && p.name === key
      );
      if (param) return param.schema.type;
    }

    return null;
  }

  private splitOutputInfo(input: string): {
    type: string;
    values: string[];
    arrayIndexElementFound: boolean;
  } | null {
    // Regex to split the input into three parts
    const regex = /^([^.#]*)\.([^.#]*)\.?(.*)$/;

    const match = input.match(regex);

    if (!match) {
      return null; // Return null if input doesn't match the expected pattern
    }

    // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
    const [_, part1, part2Raw, remainingRaw] = match;

    // Extract array index (e.g., [0]) from part2 if present
    const arrayIndexMatch = part2Raw.match(/^(.*?)(\[\d+\])$/);
    let part2 = part2Raw;
    let remaining = remainingRaw;
    let isArrayElementIndexFound = false;

    if (arrayIndexMatch) {
      part2 = arrayIndexMatch[1]; // the part without array index
      const arrayIndex = arrayIndexMatch[2]; // the [0] part
      remaining = arrayIndex + (remainingRaw ? "." + remainingRaw : "");
      isArrayElementIndexFound = true;
    }

    // Handle the remaining part
    // - Remove the leading '#' if it exists
    // - Replace '/' with '.'
    // - Ensure no leading '.' in the transformed string
    // let transformedRemaining = remaining.replace(/^#/, "").replace(/\//g, ".");
    // if (transformedRemaining.startsWith(".")) {
    //   transformedRemaining = transformedRemaining.slice(1);
    // }

    // Determine the type based on the presence of `#` or `/` in the original remaining part
    const type =
      remaining.includes("#") || remaining.includes("/")
        ? "jsonPointer"
        : "dotNotation";

    return {
      type,
      values: [part1, part2, remaining],
      arrayIndexElementFound: isArrayElementIndexFound,
    };
  }

  private extractPartsRequestParts(input: any): string[] {
    if (typeof input !== "string") {
      return []; // Ensure input is a string
    }

    // Remove wrapping { } if present
    const cleanedInput = input.replace(/^\{\$|\}$/g, "").trim(); // Removes '{$' at start and '}' at end if they exist

    // Check if the cleaned input starts with "$"
    if (!cleanedInput.startsWith("$")) {
      return []; // Return empty array if format is incorrect
    }

    // Remove the leading "$" and split by "."
    return cleanedInput.slice(1).split(".");
  }

  private identifyType(
    value: any
  ):
    | "string"
    | "number"
    | "boolean"
    | "object"
    | "currency"
    | "time"
    | "date time"
    | "array" {
    const type = typeof value;

    if (Array.isArray(value)) {
      return "array";
    }

    if (type === "object" && value !== null) {
      return "object";
    }

    // Ignore bigint by returning 'number' instead (if you prefer)
    if (type === "bigint") {
      return "number"; // Adjust this as needed
    }

    return type as
      | "string"
      | "number"
      | "boolean"
      | "object"
      | "currency"
      | "time"
      | "date time"; // cast to your defined types
  }

  private async resolveOperationPath(
    operationPath: string,
    sourceDescriptions: ASObjectList<ASSourceDescription>
  ) {
    try {
      const [sourceKeyExpression, jsonPointer] = operationPath.split("#");
      const sourceKeyMatch = sourceKeyExpression.match(
        /\{\$sourceDescriptions\.([^.]+)\.url\}/
      );

      if (!sourceKeyMatch) {
        throw new Error(
          ERROR_MESSAGES.INVALID_OPERATION_PATH.replace(
            "${operationPathValue}",
            operationPath
          )
        );
      }

      const sourceKey = sourceKeyMatch[1];

      const source = sourceDescriptions.getItemByName(sourceKey);

      if (!source) {
        throw new Error(
          ERROR_MESSAGES.SRC_DESC_NOT_FOUND.replace(
            "${sourceKey}",
            sourceKeyMatch[1]
          )
        );
      }

      // Parse the OpenAPI document, and explicitly cast the type to ApiSpec
      const api = await this.resolveSwaggerFile(
        source.getUrl(),
        source.getName()
      );
      const components = api.components || null;

      const operationData = jsonPointer
        .slice(1) // Remove the leading `#`
        .split("/") // Split into path segments
        .map((segment) => segment.replace(/~1/g, "/").replace(/~0/g, "~")) // Decode JSON Pointer
        .reduce((obj, key) => obj[key], api); // Traverse the OpenAPI document

      if (!operationData) {
        throw new Error(
          ERROR_MESSAGES.INVALID_OPERATION_PATH_ENDPOINT.replace(
            "${operationPathValue}",
            jsonPointer
          )
        );
      }

      const baseUrl = await this.extractBaseUrlSwagger(
        undefined,
        undefined,
        source.getName(),
        api
      );

      const endpoint = Object.keys(api.paths).find(
        (path) => api.paths[path] === operationData
      );

      const method = Object.keys(operationData)[0];
      const requestBody = operationData[method]?.requestBody || null;
      const serviceName = api?.info?.title;

      const operationDetails = {
        baseUrl,
        method,
        endpoint,
        summary: operationData[method]?.summary || "",
        description: operationData[method]?.description || "",
        parameters: operationData[method]?.parameters || [],
        responses: operationData[method]?.responses || {},
        requestBody: requestBody, // Extract the requestBody if present
        components,
        serviceName,
      };

      return operationDetails;
    } catch (err) {
      throw err;
    }
  }

  private async resolveSwaggerFile(
    spec: string | object,
    source: string
  ) {
    try {
      const parser = new SwaggerParser();
      const api = await parser.dereference(spec);

      return api;
    } catch (err: any) {
      throw new Error(
        `Error: Unable to read the Swagger file from the given URL. Please check the provided source description: ${source}`
      );
    }
  }

  private async extractBaseUrlSwagger(
    swaggerUrl: string | undefined,
    targetDescription = "",
    source: string,
    swaggerDoc?: any
  ) {
    try {
      // Parse the OpenAPI document
      const api = await this.resolveSwaggerFile(
        swaggerDoc ? swaggerDoc : swaggerUrl,
        source
      );

      // Check if `servers` section exists
      if (api.servers && api.servers.length > 0) {
        // Find the target server by description (optional)
        const targetServer =
          api.servers.find(
            (server: any) => server.description === targetDescription
          ) || api.servers[0];
        // Extract the URL and variables
        let url = targetServer.url;
        const variables: VariablesType = targetServer.variables || {}; // Ensure variables is typed correctly
        // Resolve variables (if any)
        for (const [key, value] of Object.entries(variables)) {
          const variableValue = value.default || ""; // Use the default value
          url = url.replace(`{${key}}`, variableValue);
        }

        // Return the resolved URL
        return url;
      }

      // Fallback to localhost if no servers are defined
      return "http://localhost";
    } catch (error) {
      throw new Error(`Error parsing OpenAPI document: ${error}`);
    }
  }

  private getEndpointLastPart(endpoint: string) {
    // Trim any leading or trailing slashes, split by '/', and return the last part
    const parts = endpoint.replace(/^\/+|\/+$/g, "").split("/");
    return parts[parts.length - 1];
  }

  private async resolveOperationId(
    swaggerUrl: string,
    operationId: string,
    sourceName: string
  ) {
    try {
      // Parse the OpenAPI document, and explicitly cast the type to ApiSpec
      const api = (await this.resolveSwaggerFile(
        swaggerUrl,
        sourceName
      )) as ApiSpec;
      const components = api.components || null;
      const baseUrl = await this.extractBaseUrlSwagger(
        undefined,
        undefined,
        sourceName,
        api
      );

      if (ASUtils.isEmpty(api)) {
        throw new Error(
          `Invalid URL in source description '${sourceName}' Unable to read the OpenAPI document at the specified path.`
        );
      }

      const serviceName = api?.info?.title;
      // Iterate through paths and operations to find the one with the given operationId
      for (const [path, methods] of Object.entries(api.paths)) {
        for (const [method, operation] of Object.entries(methods)) {
          // Explicitly type the operation to ensure proper TypeScript inference
          const op = operation as Operation; // Type assertion to Operation

          if (op.operationId === operationId) {
            // Extract the operation details
            const operationDetails = {
              baseUrl,
              method,
              endpoint: path,
              summary: op.summary || "",
              description: op.description || "",
              parameters: op.parameters || [],
              responses: op.responses || {},
              requestBody: op.requestBody || null, // Extract the requestBody if present
              components,
              serviceName,
            };

            // Return the operation details
            return operationDetails;
          }
        }
      }

      // If operationId not found, throw an error
      throw new Error(
        ERROR_MESSAGES.WF_OPERATION_ID_NT_FND.replace(
          "{operationId}",
          operationId
        ).replace("${sourceDescriptionName}", sourceName)
      );
    } catch (error) {
      throw error; // Re-throw the error so that the caller can handle it
    }
  }

  private resolveFullSchema<T>(schema: T, rootObj: T): T {
    // Recursive function to resolve references in the schema
    const resolve = (obj: any): any => {
      if (!obj || typeof obj !== "object") return obj; // Return non-objects as is

      if (obj.$ref) {
        // Resolve the reference
        const refPath = obj.$ref.replace(/^#\/components\//, "").split("/");
        let resolved: any = rootObj; // Allow indexing using `any`
        for (const part of refPath) {
          if (resolved && typeof resolved === "object" && part in resolved) {
            resolved = resolved[part];
          } else {
            throw new Error(`Invalid $ref path: ${obj.$ref}`);
          }
        }
        // Resolve recursively in case the resolved object also contains $ref
        return resolve(resolved);
      }

      // Handle objects and arrays recursively
      if (Array.isArray(obj)) {
        return obj.map((item) => resolve(item));
      } else {
        return Object.keys(obj).reduce((acc, key) => {
          acc[key] = resolve(obj[key]);
          return acc;
        }, {} as any);
      }
    };

    // Start resolving from the root schema
    return resolve(schema);
  }

  //above three functions for arazzo editor to import user created workflow blob file
  public async importPublicWorkflow(file: Blob) {
    const client = await AppStudioSDK.getApiClient();
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await client.callApi(
      "POST",
      `/workflows/public/import`,
      formData
    );
    return data;
  }

  public async generateSequenceDiagramTask(file: Blob) {
    const client = await AppStudioSDK.getApiClient();
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await client.callApi(
      "POST",
      `/workflows/sequence-diagram-tasks`,
      formData
    );
    return data;
  }

  public async getStatusSequenceDiagramTask(taskId: string) {
    const client = await AppStudioSDK.getApiClient();
    const { data } = await client.callApi(
      "GET",
      `/workflows/sequence-diagram-tasks/${taskId}`
    );
    return data;
  }

  public async getPublicWorkflowById(publicWorkflowId: string) {
    const client = await AppStudioSDK.getApiClient();
    const { data } = await client.callApi(
      "GET",
      `/workflows/public/${publicWorkflowId}`
    );
    return data;
  }

  public async removePublicWorkflowById(publicWorkflowId: string) {
    const client = await AppStudioSDK.getApiClient();
    const { data } = await client.callApi(
      "DELETE",
      `/workflows/public/${publicWorkflowId}`
    );
    return data;
  }
}
