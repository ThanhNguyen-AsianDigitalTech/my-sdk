import { ASConfigObject } from "../ASConfigObject";
import { ASObject } from "../ASObject";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { ERROR_MESSAGES, Error_Name } from "../error-handler/ErrorConstants";
import { throwError } from "../error-handler/ErrorHandler";
import {
  ASWorkflowExpressionTypeEnum,
  ASWorkflowInputTypes,
} from "../main/enums";
import { ASApi } from "./ASApi";
import { ASOutput } from "./ASOutput";
import { ASParameter } from "./ASParameter";
import { ASRequest } from "./ASRequest";
import { ASResponse } from "./ASResponse";
import { ASService } from "./ASService";
import { ASUserInput } from "./ASUserInput";
import { ASWorkflowStep } from "./ASWorkflowStep";
import { ASUtils } from "../main/ASUtils";
import { ASWorkflowOutput } from "./ASWorkflowOutput";
import { ASWorkflowInfo } from "./ASWorkflowInfo";
import { ASSourceDescription } from "./ASSourceDescription";
import { ASObjectList } from "../ASObjectList";
import { ASWorkflowFailureAction } from "./ASWorkflowFailureAction";
import { ASWorkflowLibrary } from "./ASWorkflowLibrary";

export class ASWorkflow extends ASObject {
  private info: ASWorkflowInfo;
  private sourceDescription: ASObjectList<ASSourceDescription> =
    new ASObjectList<ASSourceDescription>();
  private isAuthorizationFlow: boolean;
  private steps: ASWorkflowStep[] = [];
  private inputs: ASUserInput[] = [];
  private schemas: ASConfigObject;
  private outputs: ASWorkflowOutput[] = [];
  private workflowLibraryInfo: ASWorkflowLibrary;
  private arazzoFileUrl: string;

  public getWorkflowName = () => {
    return this.name;
  };

  public getWorkflowSteps = () => {
    return this.steps;
  };

  public getWorkflowInfo = () => {
    return this.info;
  };

  public setWorkflowInfo = (info: ASWorkflowInfo) => {
    this.info = info;
  };

  public addWorkflowStep = (stepId: string) => {
    const wfStep = new ASWorkflowStep();
    wfStep.setStepId(stepId);
    this.steps.push(wfStep);

    return wfStep;
  };

  public getWorkflowStepById = (stepId: string) => {
    try {
      const filteredStep = this.steps.find(
        (step) => step.getStepId() === stepId
      );
      if (!filteredStep) {
        throw new Error(`${stepId} :  ${ERROR_MESSAGES.WRKFL_STP_NT_FND}`);
      }
      return filteredStep;
    } catch (e) {
      throw throwError(e, Error_Name.GET_WRKFL_STP_BY_ID);
    }
  };

  public setIsAuthorizationWorkflow = (isAuthorized: boolean) => {
    this.isAuthorizationFlow = isAuthorized;
  };

  public getIsAuthorizationWorkflow = (): boolean => {
    return this.isAuthorizationFlow;
  };

  public setInputs = (inputs: ASUserInput[]) => {
    this.inputs = inputs;
  };

  public getInputs = () => {
    return this.inputs;
  };

  public addSourceDescription = (name: string, url: string, type: string) => {
    const sd = new ASSourceDescription();
    sd.setName(name);
    sd.setUrl(url);
    sd.setType(type);

    this.sourceDescription.addItem(sd);
    return sd;
  };

  public getSourceDescription = () => {
    return this.sourceDescription;
  };

  public getArazzoFileUrl = () => {
    return this.arazzoFileUrl;
  };

  public setArazzoFileUrl = (fileUrl: string) => {
    return (this.arazzoFileUrl = fileUrl);
  };

  public addInputs = (
    name: string,
    type: string,
    value: string,
    schema?: object
  ) => {
    const userInput = new ASUserInput();
    userInput.setName(name);

    if (
      !Object.values(ASWorkflowInputTypes).includes(
        type as ASWorkflowInputTypes
      )
    ) {
      const enumAsString = Object.values(ASWorkflowInputTypes).join(", ");
      throw new Error(
        ERROR_MESSAGES.INVALID_WORKFLOW_INPUT.replace(
          "${inputName}",
          name
        ).replace("${allowedTypes}", enumAsString)
      );
    }

    // if (this.getInputs().some((input) => input.getName() === name)) {
    //   throw new Error(ERROR_MESSAGES.DUPLICATE_WF_INPUT.replace('${name}', name));
    // }

    if (
      type === ASWorkflowInputTypes.OBJECT ||
      type === ASWorkflowInputTypes.ARRAY ||
      type === ASWorkflowInputTypes.COMPOSITION
    ) {
      if (!ASUtils.isEmpty(schema)) {
        userInput.setXSchema(schema!);
      } else {
        throw new Error(ERROR_MESSAGES.WRKFL_INPUT_SCHEMA);
      }
    }

    userInput.setType(type);
    userInput.setValue(value);
    this.inputs.push(userInput);

    return userInput;
  };

  //workflow execution
  public execute = async (disableProxy: boolean = false) => {
    try {
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "POST",
        `/workflows/${this.getId()}/generator`,
        {
          disableProxy,
        }
      );
      return data;
    } catch (err: any) {
      if (err.response.data && Array.isArray(err.response.data.errors)) {
        throw err.response.data;
      } else {
        throw throwError(err, Error_Name.WRKFL_EXECUTE_ERR);
      }
    }
  };

  public download = async () => {
    try {
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "GET",
        `/workflows/${this.getId()}/download-code`
      );
      return data;
    } catch (err: any) {
      if (err.response.data && Array.isArray(err.response.data.errors)) {
        throw err.response.data;
      } else {
        throw throwError(err, Error_Name.WORKFLOW_DOWNLOAD_ERR);
      }
    }
  };

  public getEnvironmentVariables = () => {
    const environmentVariables: string[] = [];
    const regex = /\$env\.(\w+)/g;

    for (const step of this.steps) {
      const endpoint = step.getApi().getEndpoint();
      if (endpoint) {
        const endpointMatches = endpoint.match(regex);
        if (endpointMatches) {
          for (const match of endpointMatches) {
            const variableName = match.replace("$env.", "");
            if (!environmentVariables.includes(variableName)) {
              environmentVariables.push(variableName);
            }
          }
        }
      }

      const parameters = step.getParameters();
      if (parameters) {
        for (const para of parameters) {
          const paramMatches = (para?.getValue() as string)?.match(regex);
          if (paramMatches) {
            for (const match of paramMatches) {
              const variableName = match.replace("$env.", "");
              if (!environmentVariables.includes(variableName)) {
                environmentVariables.push(variableName);
              }
            }
          }
        }
      }
    }

    return environmentVariables;
  };

  public getWorkflowServices = () => {
    const services: string[] = [];
    for (const step of this.steps) {
      const serviceName = step.getApi().getParent().getName();
      if (!services.includes(serviceName)) {
        services.push(serviceName);
      }
    }

    return services;
  };

  public getStepOutputParameterByRef = (outputRef: string): string => {
    try {
      const splitOutputRef: string[] = outputRef.split(".");

      const stepId = splitOutputRef[0];
      const parameterName = splitOutputRef[splitOutputRef.length - 1];
      const workflowStep: ASWorkflowStep = this.getWorkflowStepById(stepId);
      const outputParams: ASParameter[] = workflowStep
        .getOutput()
        .getParameters();
      const findParam = outputParams.find(
        (para) => para.getName() === parameterName
      );

      if (findParam) {
        return findParam.getValue();
      } else {
        throw new Error(
          `${parameterName} :  ${ERROR_MESSAGES.PARAMETER_NT_FOUND}`
        );
      }
    } catch (e) {
      throw throwError(e, Error_Name.GET_STP_OTPT_PRM_BY_REF_ERR);
    }
  };

  private getStringAfterBody = (inputString: string) => {
    // Split the input string by "body"
    const parts = inputString.split("body");
    // Check if "body" exists in the input string
    if (parts.length > 1) {
      // Return the part after "body"
      return parts[1].replace(/{|}/g, "");
    } else {
      // If "body" doesn't exist, return null or any other appropriate value
      return null;
    }
  };

  public fetchWorkflow = async (
    workflowId: string = this.getId(),
    expires?: string,
    signature?: string
  ) => {
    try {
      const extraQueryParams =
        expires && signature
          ? `?expires=${expires}&signature=${signature}`
          : "";

      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "GET",
        `/workflows/${workflowId}${extraQueryParams}`
      );

      const userInputDataResponse = await client.callApi(
        "GET",
        `/workflows/${workflowId}/user-inputs`
      );

      const workflow = data?.data;
      const userInputs = userInputDataResponse.data.data ?? [];

      this.inputs = [];
      this.steps = [];
      this.outputs = [];

      const {
        steps,
        id,
        name,
        description,
        isAuthorizationFlow,
        info,
        sourceDescriptions,
        workflowLibrary,
        updatedAt,
        createdAt,
        outputs,
        schemas,
        arazzoFileUrl,
      } = workflow;
      this.setId(id);
      this.setName(name);
      this.setDescription(description);
      this.setIsAuthorizationWorkflow(isAuthorizationFlow);
      this.setLastUpdatedTime(updatedAt);
      this.setLastSavedTime(createdAt);
      this.setArazzoFileUrl(arazzoFileUrl);
      ASUtils.validateJSONSchemas(schemas);
      this.setSchemas(schemas);
      const workflowInfo = new ASWorkflowInfo();
      workflowInfo.setTitle(info?.title);
      workflowInfo.setSummary(info?.summary);
      workflowInfo.setDescription(info?.description);
      workflowInfo.setVersion(info?.version);

      this.info = workflowInfo;
      for (const input of userInputs) {
        const {
          name,
          type,
          value,
          xSchema,
          required,
          workflowExpression,
          description,
        } = input;

        const inputInstance = this.addInputs(name, type, value, xSchema);
        inputInstance.setId(input?.id);
        inputInstance.setRequired(required);
        inputInstance.setDescription(description);
        if (workflowExpression) {
          inputInstance.setWorkflowExpression(workflowExpression.expression);
        }
        // inputInstance.setParentRef(this);
      }

      const workflowLibraryInfo = workflowLibrary[0];
      if (workflowLibraryInfo.id && workflowLibraryInfo.title) {
        this.setWorkflowLibraryInfo(
          workflowLibraryInfo.id,
          workflowLibraryInfo.title
        );
      }

      // //read source descriptions
      if (sourceDescriptions) {
        for (const srcDesc of sourceDescriptions) {
          const { id, name, url, type } = srcDesc;
          const srcDescInstance = this.addSourceDescription(name, url, type);
          srcDescInstance.setId(id);
        }
      }

      for (const stepObj of steps ?? []) {
        const workflowStep = new ASWorkflowStep();
        workflowStep.setStepId(stepObj?.stepId);
        workflowStep.setDescription(stepObj?.description);
        workflowStep.setDependsOn(stepObj?.dependsOn);

        const stepInfoResponse = await client.callApi(
          "GET",
          `/workflows/${workflowId}/steps/${stepObj.id}`
        );

        const step = stepInfoResponse.data.data;
        const {
          id,
          method,
          operationId,
          description,
          alias,
          tag,
          endpoint,
          parent,
          requestBody,
          responses,
        } = step?.api;
        const apiInstance = new ASApi();
        apiInstance.setId(id);
        apiInstance.setMethod(method);
        apiInstance.setOperationId(operationId);
        apiInstance.setDescription(description);
        apiInstance.setAlias(alias);
        apiInstance.setTag(tag);
        apiInstance.setEndpoint(endpoint);

        //initialize request body
        if (!ASUtils.isEmpty(requestBody)) {
          const apiRequestBody = new ASRequest();
          apiRequestBody.setContentType(requestBody?.contentType);
          const requestSchema: ASConfigObject = requestBody?.schema;
          apiRequestBody.setSchema(requestSchema);

          apiInstance.setRequestBody(apiRequestBody);
        }

        for (const res of responses) {
          const apiResponse = new ASResponse();
          apiResponse.setContentType(res?.contentType);
          const requestSchema: ASConfigObject = res?.schema;
          apiResponse.setSchema(requestSchema);
          apiResponse.setCode(res?.code);

          apiInstance.setResponses(apiResponse);
        }

        const serviceInstance = new ASService();
        serviceInstance.setId(parent?.id);
        serviceInstance.setName(parent?.serviceName);
        serviceInstance.setDescription(parent?.description);
        serviceInstance.setBaseUrl(parent?.baseUrl);
        serviceInstance.setLastUpdatedTime(parent?.lastUpdatedTime);
        apiInstance.setParent(serviceInstance);

        workflowStep.setApi(apiInstance);

        const {
          successAction,
          failureAction,
          output,
          parameters,
          successCriteria,
        } = step;

        for (const para of parameters) {
          const { name, value, type, workflowExpression } = para;
          const parameterInstance = workflowStep.addInputParameter(
            name,
            para?.in,
            value
          );
          parameterInstance.setType(type);
          if (workflowExpression) {
            parameterInstance.setWorkflowExpression(
              workflowExpression?.expression
            );
          }
          // parameterInstance.setXmappingSchema(xMappingSchema);
        }

        if (successCriteria) {
          for (const criteriaObj of successCriteria) {
            const { condition, context, type, workflowExpression } =
              criteriaObj;
            const criteria = workflowStep.addSuccessCriteria(
              condition,
              context,
              type
            );
            if (workflowExpression) {
              criteria.setWorkflowExpression(workflowExpression?.expression);
            }
          }
        }

        if (successAction) {
          for (const action of successAction) {
            const { type, stepId, criteria, name } = action;
            const successInstance = workflowStep.addWorkflowAction(
              "SUCCESS_ACTION",
              type,
              stepId
            );
            successInstance.setName(name);
            criteria.forEach((crt: any) => {
              const successCriteria = successInstance.addCriteria(
                crt?.context,
                crt?.condition,
                crt?.type
              );
              if (crt?.workflowExpression) {
                successCriteria.setWorkflowExpression(
                  crt?.workflowExpression.expression
                );
              }
            });
          }
        }

        if (failureAction) {
          for (const action of failureAction) {
            const { criteria } = action;
            const failureInstance = workflowStep.addWorkflowAction(
              "FAILURE_ACTION",
              action?.type,
              action?.stepId
            );
            failureInstance.setName(action?.name);
            if (failureInstance instanceof ASWorkflowFailureAction) {
              failureInstance.setRetryAfter(action?.retryAfter);
              failureInstance.setRetryLimit(action?.retryLimit);
            }

            criteria.forEach((crt: any) => {
              const failureCriteria = failureInstance.addCriteria(
                crt?.context,
                crt?.condition,
                crt?.type
              );
              if (crt?.workflowExpression) {
                failureCriteria.setWorkflowExpression(
                  crt?.workflowExpression.expression
                );
              }
            });
          }
        }
        // const match = output?.schema?.match(ASUtils.SCHEMA_PATTERN);
        // const outputSchemaRef = match[1];
        // const outputSchema = workflow?.schemas[outputSchemaRef];
        if (output?.parameters) {
          const outputInstance = new ASOutput();
          // outputInstance.setSchema(outputSchema);
          for (const outputPara of output?.parameters) {
            const outputParameterInstance = outputInstance.addOutputParameter(
              outputPara?.name,
              outputPara?.in,
              outputPara?.value
              // outputPara?.required
            );
            outputParameterInstance.setType(outputPara?.type);
            if (outputPara?.workflowExpression) {
              outputParameterInstance.setWorkflowExpression(
                outputPara?.workflowExpression?.expression
              );
            }
          }
          workflowStep.setOutput(outputInstance);
        }
        this.steps.push(workflowStep);
      }
      if (outputs) {
        this.setOutputs([]);
        for (const output of outputs) {
          const { name, outputRef } = output;

          const workflowOutputInstance = this.addOutput(name, outputRef);

          if (output?.workflowExpression) {
            workflowOutputInstance.setWorkflowExpression(
              output?.workflowExpression?.expression
            );
          }
        }
      }
    } catch (e) {
      throw await throwError(e, Error_Name.FTCH_WRKFL_ERR);
    }
  };

  public delete = async () => {
    try {
      const client = await AppStudioSDK.getApiClient();
      await client.callApi("DELETE", `/workflows/${this.getId()}`);
    } catch (e) {
      throw await throwError(e, Error_Name.DELETE_WORKFLOW_ERR);
    }
  };

  public setSchemas = (schemas: ASConfigObject) => {
    this.schemas = schemas;
  };

  public getSchemas = () => {
    return this.schemas;
  };

  public getSchemaByPath = (path: string) => {
    return ASUtils.isPathAvailableInSchema(this.schemas, path, true);
  };

  public getOutputs = () => {
    return this.outputs;
  };

  public setOutputs = (outputs: ASWorkflowOutput[]) => {
    this.outputs = outputs;
  };

  public addOutput = (name: string, ref: string): ASWorkflowOutput => {
    const workflowOutput = new ASWorkflowOutput();
    workflowOutput.setName(name);
    workflowOutput.setOutputRef(ref);

    workflowOutput.setWorkflowExpression(ref);

    if (
      workflowOutput.getWorkflowExpression().getType() ===
      ASWorkflowExpressionTypeEnum.JSONATA
    ) {
      const outputParameter = new ASParameter();
      outputParameter.setName(name);
      outputParameter.setIn("expression");
      outputParameter.setValue(ref);
      outputParameter.setType("string");
      workflowOutput.setOutput(outputParameter);
      this.outputs.push(workflowOutput);
    } else {
      const extractedData = ASUtils.extractStepOutputReference(ref);

      if (extractedData) {
        const { stepId, variable, notation, path } = extractedData;

        const step = this.getWorkflowSteps().find(
          (step) => step.getStepId() === stepId
        );
        if (!step) {
          throw new Error(
            ERROR_MESSAGES.INVALID_WORKFLOW_STEP.replace("${value}", ref)
          );
        }

        const stepOutputParameters = step.getOutput().getParameters();
        const output = stepOutputParameters.find(
          (outputPara) => outputPara.getName() === variable
        );
        if (!output) {
          throw new Error(
            ERROR_MESSAGES.STEP_OUTPUT_INCORRECT_IN_WF_OUTPUT.replace(
              "${value}",
              ref
            ).replace("${outputValue}", variable)
          );
        }

        const combiner = notation === "dot" ? "." : "#/";
        const value = `${output.getValue()}${
          combiner && path ? `${combiner}${path}` : ""
        }`;
        const outputParameter = new ASParameter();
        outputParameter.setName(name);
        outputParameter.setIn(output.getInType());
        outputParameter.setValue(value);
        outputParameter.setType(output.getType());
        workflowOutput.setOutput(outputParameter);
        workflowOutput.setWorkflowStep(step);
        this.outputs.push(workflowOutput);
      }
    }

    return workflowOutput;
  };

  public setWorkflowLibraryInfo = (id: string, name: string) => {
    const workflowLibrary = new ASWorkflowLibrary();
    workflowLibrary.setName(name);
    workflowLibrary.setId(id);
    this.workflowLibraryInfo = workflowLibrary;
  };

  public getWorkflowLibraryInfo = () => {
    return this.workflowLibraryInfo;
  };

  public getPayload() {
    return {
      name: this.getName(),
      info: this.getWorkflowInfo(),
      description: this.getDescription(),
      isAuthorizationFlow: this.getIsAuthorizationWorkflow(),
      sourceDescriptions: Array.from(this.getSourceDescription()),
      steps: this.getWorkflowSteps().map((step) => {
        let successOrder = 1;
        let failureOrder = 1;

        return {
          stepId: step.getStepId(),
          description: step.getDescription(),
          api: step.getApi(),
          parameters: step.getParameters(),
          successAction: Array.from(step.getOnSuccess()).map((action) => ({
            ...action,
            order: successOrder++,
          })),
          failureAction: Array.from(step.getOnFailure()).map((action) => ({
            ...action,
            order: failureOrder++,
          })),
          successCriteria: Array.from(step.getSuccessCriteria()),
          output: step.getOutput(),
        };
      }),
      schemas: this.getSchemas(),
      userInputs: this.getInputs()
        .map((input) => ({
          name: input.getName(),
          type: input.getType(),
          value: input.getValue(),
          description: input.getDescription(),
          xSchema: input.getXSchema(),
          required: input.isRequired(),
          workflowExpression: input.getWorkflowExpression(),
        }))
        .sort((a, b) => {
          return (b.required ? 1 : 0) - (a.required ? 1 : 0);
        }),
      outputs: this.getOutputs().map((output) => ({
        name: output.getName(),
        outputRef: output.getOutputRef(),
        workflowExpression: output.getWorkflowExpression(),
      })),
    };
  }
}
