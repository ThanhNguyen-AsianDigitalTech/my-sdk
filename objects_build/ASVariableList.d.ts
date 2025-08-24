import { ASObjectList } from "./ASObjectList";
import { ASVariable } from "./ASVariable";
export declare class ASVariableList extends ASObjectList<ASVariable> {
    delete: (id: string) => Promise<void>;
}
