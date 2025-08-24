// import { ASScreen } from "./ASScreen";
// import { AppStudioSDK } from "./axios-config/AppStudioSDK";
// import { ERROR_MESSAGES } from "./error-handler/ErrorConstants";
// import {
//   ASAppStateTypes,
//   AttributeValidateTypes,
//   DataMappingTypes,
//   DefinitionValues,
// } from "./main/enums";
// import { ExpressionHandler } from "./ExpressionHandler";
// import { ASWorkflow } from "./workflow-objects/ASWorkflow";

// export class ASDataMappingValidator {
//   private attribute: string;
//   private attributeValidateIn: AttributeValidateTypes;
//   private value: string;
//   private screen: ASScreen[] = [];
//   private workflow: ASWorkflow;
//   private destination: string;

//   private setValidateDataMappingData = (
//     attribute: string,
//     value: string,
//     attributeValidateIn: AttributeValidateTypes,
//     screen?: ASScreen[],
//     workflow?: ASWorkflow,
//     destination?: string
//   ) => {
//     this.attribute = attribute;
//     this.value = value;
//     this.attributeValidateIn = attributeValidateIn;

//     if (screen) {
//       this.screen = screen;
//     }

//     if (
//       attributeValidateIn === AttributeValidateTypes.WORKFLOW_INPUTS &&
//       !workflow
//     ) {
//       throw new Error(ERROR_MESSAGES.VALIDATE_WF_INPUTS_DT_MP);
//     }

//     if (workflow) {
//       this.workflow = workflow;
//     }

//     if (destination) {
//       this.destination = destination;
//     }
//   };

//   public validateDataMapping = (
//     attribute: string,
//     value: string,
//     attributeValidateIn: AttributeValidateTypes,
//     screen?: ASScreen[],
//     workflow?: ASWorkflow,
//     destination?: string
//   ) => {
//     this.setValidateDataMappingData(
//       attribute,
//       value,
//       attributeValidateIn,
//       screen,
//       workflow,
//       destination
//     );
//     this.validateAttribute();
//     this.validateValue(this.value);
//   };

//   private validateAttribute = () => {
//     if (AppStudioSDK.getAppState() !== ASAppStateTypes.SCREEN_LOADING)
//       switch (this.attributeValidateIn) {
//         case AttributeValidateTypes.WIDGET:
//           {
//             for (const screen of this.screen) {
//               const checkWidgetExist = screen
//                 .getWidgetList()
//                 .isItemExist(this.attribute);
//               if (!checkWidgetExist) {
//                 throw new Error(
//                   ERROR_MESSAGES.WIDGET_NT_FOUND.replace(
//                     "${name}",
//                     this.attribute
//                   )
//                 );
//               }
//             }
//           }
//           break;
//         case AttributeValidateTypes.WORKFLOW_INPUTS:
//           {
//             const userInputs = this.workflow.getInputs();
//             if (
//               !userInputs.some((input) => input.getName() === this.attribute)
//             ) {
//               throw new Error(
//                 ERROR_MESSAGES.DT_MAPPING_ATTRIBUTE_NT_FND.replace(
//                   "${attribute}",
//                   this.attribute
//                 ).replace("${workflow}", this.workflow.getName())
//               );
//             }
//           }
//           break;
//         case AttributeValidateTypes.SCREEN_PARAMS: {
//           const screen = AppStudioSDK.getAppManager()
//             .getCurrentApp()
//             .getScreenList()
//             .getItemByName(this.destination)!;
//           const screenParams = screen.getScreenParams();
//           if (!screenParams.some((param) => param === this.attribute)) {
//             throw new Error(
//               ERROR_MESSAGES.SCR_PARAM_NT_FOUND.replace(
//                 "${param}",
//                 this.attribute
//               ).replace("${screen}", this.destination)
//             );
//           }
//         }
//       }
//   };

//   private validateValue = (value: string) => {
//     if (AppStudioSDK.getAppState() !== ASAppStateTypes.SCREEN_LOADING) {
//       const type = this.identifyDataMappingType(value);

//       switch (type) {
//         case DataMappingTypes.DEFINITION:
//           {
//             const rmv$ = value.startsWith("$") ? value.substring(1) : value;
//             const valueParts = rmv$.split(".");

//             if (valueParts[0] === DefinitionValues.FORM) {
//               this.isWidgetExist(valueParts[1]);
//             } else if (valueParts[0] === DefinitionValues.SCREEN) {
//               for (const screen of this.screen) {
//                 const isScreenParamExist =
//                   screen.getScreenParams().length > 0
//                     ? screen
//                         .getScreenParams()
//                         .some((param) => param === valueParts[1])
//                     : undefined;
//                 if (!isScreenParamExist) {
//                   throw new Error(
//                     ERROR_MESSAGES.SCR_PARAM_NT_EXIST.replace(
//                       "${param}",
//                       valueParts[1]
//                     )
//                   );
//                 }
//               }
//             } else if (valueParts[0] === DefinitionValues.COMMON_CONTEXT) {
//               this.validateWithGlobalVariableList(valueParts[1]);
//             } else {
//               this.validateWorkflowDataFromVariables(
//                 valueParts[0],
//                 valueParts[1].replace(/\[\d+\]/, "")
//               );
//             }
//           }
//           break;
//         case DataMappingTypes.EXPRESSION:
//           {
//             const expressionValidator = new ExpressionHandler();
//             expressionValidator.validateStatement(value);
//             const specialCaseRegex = value.match(/\$\{(.+)\}/);
//             if (
//               specialCaseRegex &&
//               specialCaseRegex[1].trim().startsWith("#map")
//             ) {
//               const mapContext = specialCaseRegex[1].match(
//                 /#map\(\s*(\$\w[\w\d\.]*)/
//               );
//               if (mapContext && mapContext[1]) {
//                 const mapVariable = mapContext[1];
//                 this.validateValue(mapVariable);
//               }
//               const objectMatch = specialCaseRegex[1].match(
//                 /function\(\$item\)\s*\{\s*(\{[\s\S]*\})\s*\}/
//               );
//               if (objectMatch && objectMatch[1]) {
//                 let functionObject = objectMatch[1];
//                 functionObject = functionObject
//                   .replace(/'/g, '"')
//                   .replace(/(\s*:\s*)\$(\w[\w\d\.]*)/g, '$1"$2"');
//                 const convertToObject = JSON.parse(functionObject);
//                 if (functionObject) {
//                   for (const key in convertToObject) {
//                     if (convertToObject.hasOwnProperty(key)) {
//                       this.isWidgetExist(key);
//                     }
//                   }
//                 }
//               }
//             } else {
//               const variables = this.extractVariables(value);
//               if (variables && variables.length > 0) {
//                 for (const variable of variables) {
//                   const removeArrayParts = variable.replace(/\[\d+\]/, "");
//                   this.validateValue(removeArrayParts);
//                 }
//               }
//             }
//           }
//           break;
//         case DataMappingTypes.UNKNOWN: {
//           // throw new Error(ERROR_MESSAGES.DATA_MAP_VALUE_INCORRECT_FORMAT);
//         }
//       }
//     }
//   };

//   private isWidgetExist = (name: string) => {
//     for (const screen of this.screen) {
//       const widget = screen.getWidgetList().isItemExist(name);
//       if (!widget) {
//         throw new Error(
//           ERROR_MESSAGES.WIDGET_NT_FOUND.replace("${name}", name)
//         );
//       }
//     }
//   };

//   private identifyDataMappingType = (definition: string) => {
//     // Check if the string is wrapped with ${}
//     if (definition.startsWith("${") && definition.endsWith("}")) {
//       return DataMappingTypes.EXPRESSION;
//     }

//     // Check if the string starts with $
//     if (definition.startsWith("$")) {
//       return DataMappingTypes.DEFINITION;
//     }

//     // If none of the above, return 'Unknown' or any other default type
//     return DataMappingTypes.UNKNOWN;
//   };

//   private validateWorkflowDataFromVariables = (
//     workflow: string,
//     outputParam: string
//   ) => {
//     const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
//     const isWorkflowExist = currentApp
//       .getWorkflowMappingList()
//       .isItemExist(workflow);
//     if (!isWorkflowExist) {
//       throw new Error(
//         ERROR_MESSAGES.CONTEXT_NT_FOUND.replace("${context}", workflow)
//       );
//     }
//     const isOutputExist = this.checkWorkflowOutputValue(workflow, outputParam);
//     if (!isOutputExist) {
//       throw new Error(
//         ERROR_MESSAGES.OUTPUT_PARAM_NT_FOUND.replace("${param}", outputParam)
//       );
//     }
//   };

//   private checkWorkflowOutputValue = (
//     workflowName: string,
//     value: string
//   ): boolean => {
//     const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
//     const workflow = currentApp
//       .getWorkflowMappingList()
//       .getItemByName(workflowName)
//       ?.getWorkflow();

//     if (workflow) {
//       for (const step of workflow.getWorkflowSteps()) {
//         const outputParams = step.getOutput().getParameters();
//         if (outputParams.some((output) => output.getName() === value)) {
//           return true;
//         }
//       }
//     }

//     // Return false if the value was not found in any step
//     return false;
//   };

//   private extractVariables = (expression: string): string[] => {
//     // Regular expression to match variables prefixed with '$'
//     const variablePattern = /\$[a-zA-Z0-9_.]+/g;

//     // Find all matches in the expression
//     const matches = expression.match(variablePattern);

//     // Return unique variables (removing duplicates)
//     return matches ? Array.from(new Set(matches)) : [];
//   };

//   private validateWithGlobalVariableList = (variable: string) => {
//     const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
//     const isVariableExist = currentApp
//       .getVariableList()
//       .getItemByName(variable);

//     if (!isVariableExist) {
//       throw new Error(
//         ERROR_MESSAGES.GLOBAL_VARIABLE_NOT_FOUND.replace(
//           "${variable}",
//           `{${variable}}`
//         )
//       );
//     }
//   };
// }
