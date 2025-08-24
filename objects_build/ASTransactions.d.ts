import { ASAction } from "./ASAction";
import { ASAppWorkflow } from "./ASAppWorkflow";
import { ASBottomTabNavigator } from "./ASBottomTabNavigator";
import { ASBranch } from "./ASBranch";
import { ASEvent } from "./ASEvent";
import { ASExpression } from "./ASExpression";
import { ASScreen } from "./ASScreen";
import { ASVariable } from "./ASVariable";
import { ASWidget } from "./ASWidget";
export declare class ASTransactions {
    constructor(type: string);
    private type;
    private deleteSnapshots;
    private errorSnapshots;
    private committed;
    addTransaction(key: string, entity: ASEvent | ASExpression | "tabs", parent: ASBranch | ASAppWorkflow | ASScreen | ASVariable | ASBottomTabNavigator, action: () => void, widget?: ASWidget): void;
    addErrorTransaction(key: string, instance: ASEvent | ASAction | ASScreen | ASWidget, location: string): void;
    commit(): Promise<void>;
    rollback(): Promise<void>;
}
