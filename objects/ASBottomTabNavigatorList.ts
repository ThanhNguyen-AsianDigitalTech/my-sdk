import { ASBottomTabNavigator } from "./ASBottomTabNavigator";
import { ASObjectList } from "./ASObjectList";
import { Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";
import ASBottomTabNavigationLibrary from "./main/ASBottomTabNavigationLibrary";

export class ASBottomTabNavigatorList extends ASObjectList<ASBottomTabNavigator> {
  public addBottomTabNavigator = async (name: string, template: string) => {
    try {
      await ASBottomTabNavigationLibrary.fetchBottomTabNavigationData();

      const bottomTabNavigator =
        ASBottomTabNavigationLibrary.cloneByName(template);

      bottomTabNavigator.setName(name);

      this.addItem(bottomTabNavigator);
      return bottomTabNavigator;
    } catch (err) {
      throwError(err, Error_Name.ADD_BOTTOM_NAVIGATOR_ERR);
    }
  };
}
