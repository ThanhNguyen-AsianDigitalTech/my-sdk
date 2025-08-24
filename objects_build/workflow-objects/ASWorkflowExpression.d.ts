import { AS_WORKFLOW_EXPRESSION_TYPE } from "../main/types";
import { ASWorkflowContextType } from "../main/enums";
export declare function isJsonataExpression(expr: string): boolean;
export declare class ASWorkflowExpression {
    protected expression: string;
    protected expressionType: AS_WORKFLOW_EXPRESSION_TYPE | "";
    constructor(expression?: string);
    getExpression(): string;
    setExpression(expression: string): void;
    getType(): AS_WORKFLOW_EXPRESSION_TYPE | "";
    setType(type: AS_WORKFLOW_EXPRESSION_TYPE | ""): void;
    /**
     * Identifies the expression type based on the Arazzo spec.
     */
    private identifyExpressionType;
    /**
     * Detects if the given string is a valid Arazzo expression.
     */
    static isArazzoExpression(expression: string, context: ASWorkflowContextType): boolean | {
        success: false;
        error: string;
    };
}
