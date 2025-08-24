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
  ASWorkflowExpressionTypeEnum,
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
import { ASWorkflowExpression } from "./ASWorkflowExpression";
import { ASWorkflowContextType, ASValidationContextType } from "../main/enums";
import { AS_WORKFLOW_EXPRESSION_TYPE } from "../main/types"; // Ensure this is exported as a value (enum or const) from ../main/types
import JsonPointer from "jsonpointer";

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
export class ASArazzoWorkflowFactory {
  private static errors: IArazzoError[] = [];
  private static invalidStepOutputs: string[];
  private static workflow: ASWorkflow = new ASWorkflow();
  private static supportedVersion: string[];

  public static async validateSpecification(
    specificationString: string,
    languageInput?: "YAML" | "JSON"
  ) {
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
        };
      }
    } catch (err) {
      return {
        errors: this.errors,
        workflow: this.workflow,
        supportedVersions: this.supportedVersion,
      };
    }

    const multiWorkflows = this.hasMultipleWorkflows(resolvedSpec);
    if (multiWorkflows)
      return {
        errors: this.errors,
        workflow: this.workflow,
        supportedVersions: this.supportedVersion,
      };

    const validate = ajv.compile(validationSchema);
    validate(workflowDefinition);

    validate.errors?.map((err) =>
      this.addErrorMessage(
        err.instancePath,
        err.message || "unknown",
        err.params
      )
    );

    //in this we are checking if user doesn't provide the operationId or operationPath user must needs to provide x-baseUrl, x-endpoint and x-serviceName to identify API details
    const missingPropertiesOfOpenApi =
      this.checkErrorsHavingMissingPropertiesOf(
        ["operationId", "operationPath", "workflowId"],
        resolvedSpec
      );

    if (missingPropertiesOfOpenApi.length > 0) {
      for (const step of missingPropertiesOfOpenApi) {
        const { path, object } = step;

        //removing ajv validation. because we are giving custom validations
        this.errors = this.removeErrorsHavingMissingProperties([
          "operationId",
          "operationPath",
          "workflowId",
        ]);
        const index = this.errors.findIndex(
          (item) =>
            item.message === "Must match exactly one schema in oneOf" &&
            item.path === path
        );
        if (index !== -1) {
          this.errors.splice(index, 1);
        }

        if (
          !(
            "x-baseUrl" in object &&
            "x-serviceName" in object &&
            "x-endpoint" in object
          )
        ) {
          this.addErrorMessage(
            path,
            "Invalid workflow format: Provide either 'operationId' or 'operationPath'. If both are missing, you must include 'x-baseUrl', 'x-endpoint', and 'x-serviceName'.",
            {
              missingProperties:
                "'operationId', 'operationPath' OR 'x-baseUrl', 'x-endpoint', 'x-serviceName'",
            }
          );
        }
      }
    }

    this.validateWorkflowId(resolvedSpec);

    //assign arazzo version as workflow version
    this.readWorkflowInfoData(resolvedSpec);

    //validating and initializing workflow info object
    this.readArazzoInfo(resolvedSpec);

    //identifying this workflow is authorization workflow or not and flag it in ASWorkflow instance
    this.isAuthorizationWorkflow(resolvedSpec);

    //reading sourceDescriptions in arazzo workflow and assigning them into ASWorkflow instance
    this.readSourceDescriptions(resolvedSpec);

    //reading and validates the workflow inputs
    this.validateWorkflowInputs(resolvedSpec);

    //validate if workflow step have reference to another workflow
    const hasWorkflowRef = this.hasWorkflowRefInSteps(resolvedSpec);

    await this.validateWorkflowSteps(resolvedSpec, hasWorkflowRef?.stepIds);
    //reading and validates workflow outputs
    this.validateWorkflowOutputs(resolvedSpec, hasWorkflowRef?.stepIds);
    this.updateLineNumber(specificationString, language);

    // console.timeEnd("start-reading"); 
    return {
      errors: this.errors,
      workflow: this.workflow,
      supportedVersions: this.supportedVersion,
    };
  }

  private static async getSupportedVersions() {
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

  private static async getValidationSchema(version: string) {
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

  private static validateWorkflowId(specification: any) {
    const { workflows } = specification;
    const workflowObj = workflows[0];
    if (!workflowObj?.workflowId) {
      this.addErrorMessage("/workflows/0", ERROR_MESSAGES.WF_ID_NOT_PROVIDED, {
        missingProperty: "workflowId",
      });
    }
  }

  private static convertPath(path: string) {
    return path
      .replace(/^\/|\/$/g, "") // Remove leading/trailing slashes
      .split("/")
      .map((part: any) => (isNaN(part) ? part : `${part}`)) // Keep numbers as strings
      .join("."); // Join with dots
  }

  private static updateLineNumber(
    specification: string,
    language: "YAML" | "JSON"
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
    this.errors = this.errors.map((error) => {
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
  }

  /**
   * Gets the closest existing node by path.
   * If a key is missing, it returns the last found valid parent node.
   */
  private static getNodeByPathForYaml(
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
  private static getLineAndColumnFromPositionForYaml(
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

  private static clearWorkflow() {
    this.workflow = new ASWorkflow();
  }

  private static async validateWorkflowSteps(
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
          let expressionError = "";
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
              expressionError = exprResult.error || "";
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
              let expressionError = "";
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
                  expressionError = exprResult.error || "";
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
              let expressionError = "";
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
                  expressionError = exprResult.error || "";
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

          let isExpression = true;
          let expressionError = "";
          const exprResult = ASWorkflowExpression.isArazzoExpression(
            outputParaString,
            ASWorkflowContextType.OUTPUTS
          ); 
          
          if (typeof exprResult === "object" && exprResult.success === false) {
            isExpression = false;
            expressionError = exprResult.error || "";
          } else if (typeof exprResult === "boolean") {
            isExpression = exprResult;
          }

          if (!isExpression) {
            this.addErrorMessage(
              `/workflows/0/steps/${stepIndex}/outputs/${key}`,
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
              `/workflows/0/steps/${stepIndex}/outputs/${key}`,
              ERROR_MESSAGES.INVALID_STEP_OUTPUT_FORMAT.replace(
                "${output}",
                outputParaString
              ).replace("${stepId}", stepId),
              { invalidOutput: outputParaString }
            );
            this.invalidStepOutputs.push(`$steps.${stepId}.${key}`);
            return;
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
              `/workflows/0/steps/${stepIndex}/outputs/${key}`,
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
            let expressionError = "";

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
                expressionError = exprResult.error || "";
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

              if (!isExpression && !inputData) {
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
            } else if (!isExpression && valueParts[0] === "steps") {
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
                    let expressionError = "";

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
                        expressionError = exprResult.error || "";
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
                    let expressionError = "";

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
                        expressionError = exprResult.error || "";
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

                        if (!isExpression && !inputData) {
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
                    let expressionError = "";

                    if (parameterValue && typeof parameterValue === "string" && parameterValue !== null) { 
                      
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
                        expressionError = exprResult.error || "";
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

                        if (!isExpression && !inputData) {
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
                          parameterType = inputData.getType();
                        }
                      } else if (valueParts[0] === "steps") {
                        const isValidReference = this.validateStepReference(
                          parameterValue,
                          `/workflows/0/steps/${stepIndex}/requestBody/payload`,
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

  private static validateStepReference(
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
        return { status: false, outputDataType: "string" };
      } else {
        const stepOutputs = step.getOutput();
        const stepOutputData = stepOutputs
          .getParameters()
          .find((para) => para.getName() === outputParameterName);
        if (!stepOutputData) {
          this.addErrorMessage(
            path,
            ERROR_MESSAGES.STEP_REFERENCE_INVALID.replace("${reference}", value)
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
          return { status: false, outputDataType: "string" };
        } else {
          // Validate path if it exists in the extracted data
          if (extractedData.path) {
            const responses = step.getApi().getResponses();
            if (responses) {
              const pathIsAvailable = this.checkPathAvailable(
                responses,
                extractedData.path,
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
                  { invalidStepReference: value, invalidPath: extractedData.path }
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
  private static isValidRegex(pattern: string): boolean {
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

  private static isJsonPathValid(path: string): boolean {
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

  private static checkAllPathParamsAreDefined(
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

  private static isPathParameterExist(url: string, value: string): boolean {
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

  private static validateNextStepIdSuccessAndFailure(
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

  private static processValue(value: any): any {
    if (
      typeof value === "string" &&
      value.startsWith("{") &&
      value.endsWith("}")
    ) {
      return value.slice(1, -1); // Remove only the first `{` and the last `}`
    }
    return value; // Return the original value if conditions don't match
  }

  private static isStepReferencesExists(value: string): string | null {
    const match = value.match(/\$steps\.[\w.-]+/);
    return match ? match[0] : null;
  }

  private static isMultiline(value: any) {
    return typeof value === "string" && value.includes("\n");
  }

  private static validateWorkflowOutputs(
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
  private static validateSingleWorkflowOutput(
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

    const extractedData = ASUtils.extractStepOutputReference(value);
    
    // Handle step references (both simple and complex)
    if (extractedData) {
      if (!this.validateStepOutputReference(value, outputPath, key, extractedData, invalidSteps)) {
        return; // Validation failed, error already added
      }
    }

    // Create the workflow output if no errors
    this.createWorkflowOutput(key, value);
  }

  /**
   * Validates expression syntax and returns validation result
   * @param value The expression to validate
   * @returns Object with validation status and optional error message
   */
  private static validateExpressionSyntax(value: string): {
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
  private static validateStepOutputReference(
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
  private static createWorkflowOutput(key: string, value: string) {
    if (this.errors.length === 0) {
      const workflowOutput = this.workflow.addOutput(key, value);
      if (value) {
        workflowOutput.setWorkflowExpression(value);
      }
    }
  }

  private static checkPathAvailable(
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

  private static validateJsonPointerAgainstSchema(schema: any, pointer: any) {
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

  private static validateWorkflowInputs(specification: any) {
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
  
              if (requiredFields?.includes(property)) {
                workflowInput.setRequired(true);
              }
            }
          }
        }
      }
    }
  }

  private static isSchemaPathAvailable(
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

  private static getSchemaFromPart(schema: any, key: string): any {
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

  private static checkCircularDependency(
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

  private static readSourceDescriptions(specification: any) {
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

  private static isAuthorizationWorkflow(specification: any) {
    if (!specification?.workflows?.length) {
      return;
    }

    const {
      workflows: [{ "x-isAuthorizationFlow": isAuthorizationFlow }],
    } = specification;

    this.workflow.setIsAuthorizationWorkflow(isAuthorizationFlow ?? false);
  }

  private static readWorkflowInfoData(specification: any) {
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

  private static readArazzoInfo(specification: any) {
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
  private static checkErrorsHavingMissingPropertiesOf(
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

  private static getObjectByPath(specification: any, path: string): any {
    const keys = path.split("/").filter(Boolean); // Convert path string into array of keys
    return keys.reduce(
      (obj, key) => (obj && obj[key] !== undefined ? obj[key] : null),
      specification
    );
  }

  private static removeErrorsHavingMissingProperties(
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

  private static isJsonObject(content: unknown): any {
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

  private static hasMultipleWorkflows(specification: any) {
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

  private static hasWorkflowRefInSteps(specification: any) {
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

  private static addErrorMessage(path: string, message: string, params?: any) {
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

  private static async resolveSpecification(spec: any) {
    try {
      const resolvedJson = await $RefParser.dereference(spec, {
        mutateInputSchema: false,
      });
      return resolvedJson;
    } catch (error) {
      console.error("Error resolving $refs:", error);
    }
  }

  private static findInputsInString(input: string) {
    const regex = /\$inputs\.(\w+)/g; // Match $inputs. followed by word characters
    let match;
    const results = [];

    // Use a loop to find all matches
    while ((match = regex.exec(input)) !== null) {
      results.push(match[1]); // Extract the value after the dot
    }

    return results;
  }

  private static findTypeForStepParameters(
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

  private static isValidStepReference(parameter: string) { 
    const pattern = /^\$steps\.[a-zA-Z0-9_-]+\.outputs\.[a-zA-Z0-9_-]+(?:(?:\[[0-9]+\])?(?:\.[a-zA-Z0-9_-]+(?:\[[0-9]+\])?)*)?(?:#\/[^\s]*)?$/;
    return pattern.test(parameter);
  }

  private static extractStepDetails(parameter: string) {
    const pattern = /^\$steps\.([a-zA-Z0-9_]+)\.outputs\.([a-zA-Z0-9_]+)$/;
    const match = parameter.match(pattern);

    if (match) {
      return { stepName: match[1], outputValue: match[2] };
    }
    return null; // Return null if input format is invalid
  }

  private static identifySuccessSchema(apiResponses: any): any | null {
    const successCodes = Object.keys(apiResponses).filter((code) =>
      /^[23]\d\d$/.test(code)
    );
    if (successCodes.length === 0) return null; // No success or redirection responses

    // Pick the first available success/redirect response (modify logic if merging required)
    return apiResponses[successCodes[0]];
  }

  private static findTypeFromJsonSchema(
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

  private static splitOutputInfo(input: string): {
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

  private static extractPartsRequestParts(input: any): string[] {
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

  private static identifyType(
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

  private static async resolveOperationPath(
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

  private static async resolveSwaggerFile(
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

  private static async extractBaseUrlSwagger(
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

  private static getEndpointLastPart(endpoint: string) {
    // Trim any leading or trailing slashes, split by '/', and return the last part
    const parts = endpoint.replace(/^\/+|\/+$/g, "").split("/");
    return parts[parts.length - 1];
  }

  private static async resolveOperationId(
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

  private static resolveFullSchema<T>(schema: T, rootObj: T): T {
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
  public static async importPublicWorkflow(file: Blob) {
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

  public static async generateSequenceDiagramTask(file: Blob) {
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

  public static async getStatusSequenceDiagramTask(taskId: string) {
    const client = await AppStudioSDK.getApiClient();
    const { data } = await client.callApi(
      "GET",
      `/workflows/sequence-diagram-tasks/${taskId}`
    );
    return data;
  }

  public static async getPublicWorkflowById(publicWorkflowId: string) {
    const client = await AppStudioSDK.getApiClient();
    const { data } = await client.callApi(
      "GET",
      `/workflows/public/${publicWorkflowId}`
    );
    return data;
  }

  public static async removePublicWorkflowById(publicWorkflowId: string) {
    const client = await AppStudioSDK.getApiClient();
    const { data } = await client.callApi(
      "DELETE",
      `/workflows/public/${publicWorkflowId}`
    );
    return data;
  }
}
