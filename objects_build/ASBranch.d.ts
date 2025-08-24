import { ASAction, ASActionType } from "./ASAction";
import { ASExpression } from "./ASExpression";
import { ASObject } from "./ASObject";
export declare class ASBranch extends ASObject {
    private isFunction;
    private functionName;
    private expressions;
    setIsFunction: (isFunc: boolean) => void;
    getIsFunction: () => boolean;
    setFunctionName: (funcName: string) => void;
    getFunctionName: () => string;
    addExpression: (statement: string, actionHandlerType: ASActionType, handler: string) => ASAction;
    private validateScreenAvailability;
    private validateWorkflowAvailability;
    setExpressions: (expressions: ASExpression[]) => void;
    getexpressions: () => ASExpression[];
    removeExpression: (id: string) => void;
    getPayload(): {
        id: string;
        isFunction: boolean;
        functionName: string;
        expressions: {
            id: string;
            statement: string;
            action: {
                type: ASActionType;
                value: string;
                dataMapping: import("./ASConfigObject").ASConfigObject;
            };
        }[];
        name: string;
    };
    save(): Promise<void>;
}
