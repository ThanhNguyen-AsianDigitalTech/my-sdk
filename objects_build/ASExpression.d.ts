import { ASObject } from "./ASObject";
import { ASAction, ASActionType } from "./ASAction";
import { ASBranch } from ".";
export declare class ASExpression extends ASObject {
    private statement;
    private action;
    private parentRef;
    constructor();
    setStatement: (statement: string) => void;
    getStatement: (decode?: boolean) => string;
    setAction: (actionType: ASActionType, actionValue: string) => ASAction;
    getAction: () => ASAction;
    setParentRef: (parentRef: ASBranch) => void;
    getParentRef: () => ASBranch;
}
