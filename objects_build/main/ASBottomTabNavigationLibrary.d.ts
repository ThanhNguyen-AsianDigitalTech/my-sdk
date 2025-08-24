import { ASBottomTabNavigator } from "../ASBottomTabNavigator";
import { ASObjectList } from "../ASObjectList";
export declare class ASBottomTabNavigationLibrary extends ASObjectList<ASBottomTabNavigator> {
    private static _instance;
    static getInstance(): ASBottomTabNavigationLibrary;
    fetchBottomTabNavigationData: () => Promise<void>;
    cloneByName: (name: string) => ASBottomTabNavigator;
}
declare const _default: ASBottomTabNavigationLibrary;
export default _default;
