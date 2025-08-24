import { ASEvent, ASScreen } from ".";
import { AttributeValidateTypes } from "./main/enums";
export declare class ASDataMappingValidator {
    private attribute;
    private value;
    private attributeValidationContext;
    private screenRefs;
    private event;
    private setData;
    validateDataMapping(attribute: string, value: string, attributeValidationContext: AttributeValidateTypes, screenRef?: ASScreen[], event?: ASEvent): void;
    private validateAttribute;
    private validateWidget;
    private validateWorkflowInputs;
    private validateScreenParams;
    private validateValue;
    private handleDefinitionTypes;
    private handleExpressionTypes;
    private extractVariables;
    private validateWorkflowDataFromVariables;
    private checkWorkflowOutputValue;
    private validateWithGlobalVariableList;
    private isWidgetExist;
    private identifyDataMappingType;
}
