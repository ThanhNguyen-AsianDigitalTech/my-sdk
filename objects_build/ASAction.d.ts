import { ASAppWorkflow } from "./ASAppWorkflow";
import { ASBranch } from "./ASBranch";
import { ASConfigObject } from "./ASConfigObject";
import { ASExpression } from "./ASExpression";
import { ASNotification } from "./ASNotification";
import { ASScreen } from "./ASScreen";
import { ASVariable } from "./ASVariable";
export type ASActionType = "BRANCH" | "WORKFLOW" | "SCREEN" | "NOTIFICATION";
export declare class ASAction {
    private type;
    private value;
    private dataMapping;
    private actionHandler;
    private parentRef;
    constructor(type: ASActionType, value: string);
    getActionHandler(): string | ASScreen | ASVariable | ASAppWorkflow | ASBranch | ASNotification;
    private getHandlerInstance;
    getActionHandlerId(): string;
    getActionHandlerName(): string;
    getType: () => ASActionType;
    getValue: (decode?: boolean) => string;
    getDataMapping: (decode?: boolean) => ASConfigObject;
    setDataMapping: (mapKey: string, value: string) => void;
    removeDataMapping(key: string, encoded?: boolean): void;
    setParentRef(parentRef: ASExpression): void;
    getParentRef(): ASExpression;
}
