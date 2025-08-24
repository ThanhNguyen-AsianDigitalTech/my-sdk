import { ASEnvironment } from "./ASEnvironment";
import { ASObjectList } from "./ASObjectList";
import "./extentions/ArrayExtentions";
export declare class ASEnvironmentList extends ASObjectList<ASEnvironment> {
    getEnvironmentTypes: () => string[];
    getEnvironmentByType: (envType: string) => ASEnvironment[];
    getAttributeByEnvironment: (envType: string, attribute: string) => ASEnvironment;
    addEnvironment: (environmentType: string, attribute: string, value: string) => ASEnvironment;
}
