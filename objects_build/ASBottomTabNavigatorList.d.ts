import { ASBottomTabNavigator } from "./ASBottomTabNavigator";
import { ASObjectList } from "./ASObjectList";
export declare class ASBottomTabNavigatorList extends ASObjectList<ASBottomTabNavigator> {
    addBottomTabNavigator: (name: string, template: string) => Promise<ASBottomTabNavigator | undefined>;
}
