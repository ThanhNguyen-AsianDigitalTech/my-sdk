import { ASWidget } from "../ASWidget";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { Error_Name } from "../error-handler/ErrorConstants";
import { throwError } from "../error-handler/ErrorHandler";
import { v4 as uuidv4 } from "uuid";
import { ASProperty } from "../ASProperty";
import { ASUtils } from "..";
// import { categories, widgets } from "../sample-data/sample-widget-data.json";

export class ASWidgetLibrary {
  private static _instance: ASWidgetLibrary;
  widgets: ASWidget[] = [];
  categories: string[] = [];

  public static getInstance(): ASWidgetLibrary {
    if (!ASWidgetLibrary._instance) {
      ASWidgetLibrary._instance = new ASWidgetLibrary();
    }
    return ASWidgetLibrary._instance;
  }

  public getWidgets = async (
    category: string = "",
    userWidgets: boolean = false
  ) => {
    try {
      const pageSize = 15;
      let pageNumber = 1;
      let hasMoreData = true;
      let totalRecords = 0;

      const client = await AppStudioSDK.getApiClient();

      while (hasMoreData) {
        const widgetLibData = await client.callApi(
          "GET",
          `/widget-libraries`,
          undefined,
          { pageNumber: pageNumber, pageSize: pageSize }
        );

        const widgetData = widgetLibData?.data?.data;
        // this.categories = widgetLibData?.data?.data?.categories;

        for (const widget of widgetData) {
          const widgetInstance = new ASWidget(widget?.type);
          widgetInstance.setId(widget?.id);

          if (widget?.category) {
            widgetInstance.setCategory(widget?.category);
          }

          if (widget?.dataType) {
            widgetInstance.setDataType(widget?.dataType);
          }

          if (widget?.icon) {
            widgetInstance.setIcon(widget?.icon);
          }

          if (widget?.isUserWidget) {
            widgetInstance.setIsUserWidget(widget?.isUserWidget);
          }

          if (widget?.wrapper) {
            widgetInstance.setWrapper(widget?.wrapper);
          }

          if (widget?.validationSupported) {
            widgetInstance.setSupportedValidationRules(
              widget?.validationSupported
            );
          }

          if (widget?.properties) {
            for (const property of widget?.properties) {
              const propertyInstance = widgetInstance.addProperty(
                property?.name,
                property?.value,
                property?.isStyleProp,
                property?.styleProp,
                property?.type,
                "",
                property?.valueList || []
              );

              propertyInstance.setCategory(property?.category);
              propertyInstance.setDescription(property?.description);
              propertyInstance.setPropertyParameterMapping(
                property?.propertyParameterMapping || {}
              );
            }
          }

          this.widgets = [...this.widgets, widgetInstance];
        }

        const pagingInfo = widgetLibData.data?.paging;
        totalRecords = pagingInfo?.totalRecords;
        hasMoreData = ASUtils.hasMoreData(pageSize, pageNumber, totalRecords);
        pageNumber++;
      }

      return this.widgets;
    } catch (err) {
      console.log(err);
      throwError(err, Error_Name.WDGT_GET_ERR);
    }
  };

  public getCategories = () => {
    return this.categories;
  };

  public getWidgetByType = (type: string) => {
    try {
      if (this.widgets && this.widgets.length > 0) {
        return this.findWidget(type);
      } else {
        throw new Error("Widget Library not initialized");
      }
    } catch (e) {
      throw new Error(`Cannot find widget data (${type}).`);
    }
  };

  private findWidget = (type: string) => {
    const findWidget = this.widgets.find((widget) => widget.getType() === type);
    if (!findWidget) {
      throw new Error(`Widget with type '${type}' not found.`);
    }
    return findWidget;
  };

  public cloneBaseWidget = async (widgetType: string): Promise<ASWidget> => {
    try {
      const findWidget = this.getWidgetByType(widgetType);

      // const cloneWidget: newASWidget = {
      //   ...findWidget,
      // };
      const cloneWidget = new ASWidget(findWidget.getType());
      cloneWidget.setCategory(findWidget.getCategory());
      cloneWidget.setDataType(findWidget.getDataType());
      cloneWidget.setIsUserWidget(findWidget.getIsUserWidget());
      cloneWidget.setWrapper(findWidget.getWrapper());
      cloneWidget.setSupportedValidationRules(
        findWidget.getSupportedValidationRules()
      );
      cloneWidget.setId(uuidv4());

      if (findWidget.getAllProperties()) {
        for (const property of findWidget.getAllProperties()) {
          const propertyInstance = cloneWidget.addProperty(
            property?.getName(),
            property?.getValue(),
            property?.getIsStyleProp(),
            property?.getStyleProp(),
            property?.getType(),
            "",
            property?.getValueList() || []
          );

          propertyInstance.setId(uuidv4());
          propertyInstance.setCategory(property?.getCategory());
          propertyInstance.setDescription(property?.getDescription());
          propertyInstance.setPropertyParameterMapping(
            property?.getPropertyParameterMapping() || {}
          );
        }
      }

      return cloneWidget;
    } catch (err) {
      throwError(err, Error_Name.WDGT_GET_PRPT_ERR);
      throw err;
    }
  };

  public getWidgetPropertiesByType = (type: string) => {
    const props: ASProperty[] = [];
    const findWidget = this.getWidgetByType(type);
    const properties = findWidget.getAllProperties();

    properties.map((property: ASProperty) => props.push(property));

    return props;
  };
}

// export const ASWidgetLibrary = WidgetLibrary.getInstance();
export default ASWidgetLibrary.getInstance();
