import { ASBottomTabNavigator } from "../ASBottomTabNavigator";
import { ASObjectList } from "../ASObjectList";
import { v4 as uuidV4 } from "uuid";
import { ASProperty } from "../ASProperty";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { throwError } from "../error-handler/ErrorHandler";
import { Error_Name } from "../error-handler/ErrorConstants";

export class ASBottomTabNavigationLibrary extends ASObjectList<ASBottomTabNavigator> {
  private static _instance: ASBottomTabNavigationLibrary;

  public static getInstance(): ASBottomTabNavigationLibrary {
    if (!ASBottomTabNavigationLibrary._instance) {
      ASBottomTabNavigationLibrary._instance =
        new ASBottomTabNavigationLibrary();
    }
    return ASBottomTabNavigationLibrary._instance;
  }

  public fetchBottomTabNavigationData = async () => {
    try {
      const client = await AppStudioSDK.getApiClient();
      const systemNavBars = await client.callApi("GET", `/nav-bar`);

      const navBarData = systemNavBars?.data?.data;

      this.clear();

      for (const navBar of navBarData) {
        const bottomTabNavigator = new ASBottomTabNavigator();
        bottomTabNavigator.setId(navBar?.id);
        bottomTabNavigator.setName(navBar?.name);

        if (Array.isArray(navBar?.properties)) {
          for (const prop of navBar?.properties) {
            const property = new ASProperty();
            property.setName(prop?.name);
            property.setValue(prop?.value);
            property.setValueList(prop?.valueList);
            property.setIsStyleProp(prop?.isStyleProp);
            property.setType(prop?.type);
            property.setStyleProp(prop.stylePropName);
            bottomTabNavigator.getAllProperties().addItem(property);
          }
        }
        this.addItem(bottomTabNavigator);
      }
    } catch (err) {
      throwError(err, Error_Name.BOTTOM_TB_FETCH_ERR);
    }
  };

  public cloneByName = (name: string) => {
    const template = this.getItemByName(name);

    if (!template) {
      throw new Error("Invalid bottom tab navigator template");
    } else {
      const bottomTabNavigator = new ASBottomTabNavigator();
      bottomTabNavigator.setId(uuidV4());
      bottomTabNavigator.setTemplate(name);

      //cloning app header styles
      for (const prop of template.getAllProperties()) {
        const property = new ASProperty();
        property.setName(prop.getName());
        property.setValue(prop.getValue());
        property.setValueList(prop.getValueList());
        property.setIsStyleProp(prop.getIsStyleProp());
        property.setType(prop.getType());
        property.setStyleProp(prop.getStyleProp());

        bottomTabNavigator.getAllProperties().addItem(property);
      }

      return bottomTabNavigator;
    }
  };
}

export default ASBottomTabNavigationLibrary.getInstance();
