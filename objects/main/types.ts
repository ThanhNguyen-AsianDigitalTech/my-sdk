import {
  ASDataTypeEnum,
  ASEventHandlerEnum,
  ASEventTypesEnum,
  ASLoadOnlyEnums,
  ASScreenTemplateEnum,
  ASValidationTypesEnums,
  ASWorkflowActionCriteriaEnums,
  ASRuntimeExpressions,
  ASWorkflowExpressionTypeEnum,
} from "./enums";

export type ASDataTypes = `${ASDataTypeEnum}`;
export type EventTypes = `${ASEventTypesEnum}`;
export type ASEventHandlerTypes = `${ASEventHandlerEnum}`;
export type ASLoadOnlyTypes = `${ASLoadOnlyEnums}`;
export type ASWorkflowActionCriteriaTypes = `${ASWorkflowActionCriteriaEnums}`;
export type ASValidationTypes = `${ASValidationTypesEnums}`;
export type ASScreenTemplateTypes = `${ASScreenTemplateEnum}`;

export type ASPaginationOptions = {
  pageNumber: number;
  pageSize: number;
  summary?: boolean;
  sort?: Record<string, "ASC" | "DESC">;
  loadAll: boolean;
  search?: Record<string, string | boolean | number>;
};

export type ASAuthTypes = "ApiKey" | "Bearer" | "InheritFromParent";

export type ASAppHeaderActionAlignments = "LEFT" | "RIGHT";

export type ASAppHeaderTitleAlignment = "LEFT" | "CENTER" | "RIGHT";

export type TestData = {
  screenId: string;
  screenName: string;
  testCaseId: string;
  testData: any[];
};

export type ASTestSuiteStatus = "SUCCESS" | "FAILED";

export const AS_RUNTIME_SINGLE_TOKEN_EXPRESSIONS = [
  ASRuntimeExpressions.URL,
  ASRuntimeExpressions.METHOD,
  ASRuntimeExpressions.STATUS_CODE,
] as const;

export const AS_RUNTIME_PREFIXED_EXPRESSIONS = [
  ASRuntimeExpressions.INPUTS,
  ASRuntimeExpressions.OUTPUTS,
  ASRuntimeExpressions.STEPS,
  ASRuntimeExpressions.WORKFLOWS,
] as const;

export const AS_ALLOWED_ROOT_EXPRESSIONS = [
  ASRuntimeExpressions.INPUTS,
  ASRuntimeExpressions.OUTPUTS,
  ASRuntimeExpressions.STEPS,
  ASRuntimeExpressions.WORKFLOWS,
  ASRuntimeExpressions.REQUEST,
  ASRuntimeExpressions.RESPONSE,
  ASRuntimeExpressions.URL,
  ASRuntimeExpressions.METHOD,
  ASRuntimeExpressions.STATUS_CODE,
] as const;

export type AS_WORKFLOW_EXPRESSION_TYPE =
  | ASWorkflowExpressionTypeEnum.RUNTIME
  | ASWorkflowExpressionTypeEnum.JSONPATH
  | ASWorkflowExpressionTypeEnum.JSONPOINTER
  | ASWorkflowExpressionTypeEnum.REGEX
  | ASWorkflowExpressionTypeEnum.LITERAL
  | ASWorkflowExpressionTypeEnum.JSONATA;

