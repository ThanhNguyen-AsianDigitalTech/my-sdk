import { ASAppHeader } from "../app-header/ASAppHeader";
import { ASAppHeaderAction } from "../app-header/ASAppHeaderAction";
import { ASConfigObject } from "../ASConfigObject";
import { ASObjectList } from "../ASObjectList";
import { ASProperty } from "../ASProperty";
import { ASScreen } from "../ASScreen";
import { ASScreenComponent } from "../ASScreenComponent";
import { ASScreenParameter } from "../ASScreenParameter";
import { SCREEN_OPTIONS } from "../assets/constants";
import { ASWidget } from "../ASWidget";
import { ASWidgetFactory } from "../ASWidgetFactory";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { Error_Name } from "../error-handler/ErrorConstants";
import { throwError } from "../error-handler/ErrorHandler";
import { ASTestCase } from "../test-suite/ASTestCase";
import { ASTestStep } from "../test-suite/ASTestStep";
import { ASTestCaseQueryAction } from "../test-suite/ASWidgetTestCaseGenerator";
import { ASUtils } from "./ASUtils";
import { ASScreenTemplateEnum, ASStateTypes } from "./enums";
import { ASScreenTemplateTypes } from "./types";

type ASScreenLibraryPaginationOptions = {
  pageNumber: number;
  pageSize: number;
  sort?: string;
};

export class ASScreenLibrary extends ASObjectList<ASScreen> {
  private static instance: ASScreenLibrary;
  private totalRecordsScreenTemplate: number;
  private totalRecordsLayoutTemplate: number;

  public getTotalRecordsScreenLayout = (): number => {
    return this.totalRecordsScreenTemplate;
  };

  public getTotalRecordsLayoutTemplate = (): number => {
    return this.totalRecordsLayoutTemplate;
  };

  public static getInstance(): ASScreenLibrary {
    if (!ASScreenLibrary.instance) {
      ASScreenLibrary.instance = new ASScreenLibrary();
    }
    return ASScreenLibrary.instance;
  }

  public fetchAllScreenTemplates = async (summary: boolean = true) => {
    const result: ASScreen[] = [];
    result.push(
      ...(await this.fetchAllScreenForTemplate(
        ASScreenTemplateEnum.LAYOUT_TEMPLATE,
        summary
      ))
    );
    result.push(
      ...(await this.fetchAllScreenForTemplate(
        ASScreenTemplateEnum.SCREEN_TEMPLATE,
        summary
      ))
    );
    return result;
  };

  public fetchNextScreen = async ({
    paginationOptions,
    type,
    searchText,
    summary = true,
  }: {
    paginationOptions: ASScreenLibraryPaginationOptions;
    type?: ASScreenTemplateTypes;
    searchText?: string;
    summary?: boolean;
  }) => {
    try {
      const fetchPage = async (page: number) => {
        const client = await AppStudioSDK.getApiClient();
        const { data } = await client.callApi("GET", "/screens", undefined, {
          pageSize: paginationOptions.pageSize,
          pageNumber: page,
          sort: "name",
          type,
          searchText,
        });
        const screens = data?.data ?? [];
        const screenDetails = summary
          ? this.fetchScreensTemplateSummary(screens)
          : await this.fetchScreenByIds(screens);

        // Update pagination info
        const pagingInfo = data?.paging;
        if (type === "LayoutTemplate") {
          this.totalRecordsLayoutTemplate = pagingInfo?.totalRecords;
        } else {
          this.totalRecordsScreenTemplate = pagingInfo?.totalRecords;
        }
        return screenDetails;
      };

      this.clear();
      return await fetchPage(paginationOptions.pageNumber);
    } catch (err) {
      throwError(err, Error_Name.SCR_TEMPLATE_FTCH_ERR);
    }
  };

  private fetchScreensTemplateSummary(screens: any) {
    const result: ASScreen[] = [];
    if (!screens || screens.length === 0) {
      return result;
    }
    for (const screenSrc of screens) {
      if (screenSrc) {
        const screen = new ASScreen(screenSrc.name, screenSrc.type);
        screen.setId(screenSrc.id);
        screen.setDescription(screenSrc.description);
        screen.setDisplayImage(screenSrc.displayImage);
        result.push(screen);
      }
    }
    return result;
  }

  public fetchScreenMetadata = async (
    screenId: string,
    deep: boolean = false
  ) => {
    const client = await AppStudioSDK.getApiClient();
    const { data: metadataData } = await client.callApi(
      "GET",
      `/screens/${screenId}/metadata`,
      null,
      {
        deep: deep,
      }
    );
    const srcMetadata = metadataData?.data ?? [];
    const resultMetadata: ASConfigObject[] = [];
    srcMetadata.forEach((metadata: any) => {
      resultMetadata.push(metadata);
    });
    return resultMetadata;
  };

  public fetchScreenByIds = async (screenIdData: any[]) => {
    try {
      const screensArr: ASScreen[] = [];
      for (const screenId of screenIdData) {
        const client = await AppStudioSDK.getApiClient();
        const { data } = await client.callApi(
          "GET",
          `/screens/${screenId?.id}`
        );
        const scr = data?.data;
        let scrInstance = this.isItemExist(scr.id)
          ? this.getItemById(scr.id)!
          : new ASScreen(scr.name, scr.type);
        scrInstance = await ASScreenLibrary.createASScreenFromDataSouce(
          scrInstance,
          scr
        );
        screensArr.push(scrInstance);

        if (!this.isItemExist(scrInstance.getId())) {
          this.addItem(scrInstance);
        }
      }

      return screensArr;
    } catch (e) {
      throw throwError(e, Error_Name.FETCH_SCR_ID_ERR);
    } finally {
    }
  };

  static async initializeWidgetTree(
    widgetJson: any,
    screenRef: ASScreen,
    summary: boolean = false,
    component?: ASScreenComponent,
    parentWidget: ASWidget | null = null // This is for keeping track of parent
  ): Promise<void> {
    for (const widgetData of widgetJson) {
      // Create the widget instance from the JSON data
      const widget = await ASWidgetFactory.createFromJson(
        widgetData,
        screenRef,
        summary
      );

      // If this is a top-level widget (i.e., no parent provided), add it to the widget list
      if (!parentWidget) {
        if (component) {
          component.getWidgetList().addItem(widget);
        } else {
          screenRef.getWidgetList().addItem(widget);
        }
      } else {
        // Add the widget as a child of the current parent
        parentWidget.addItem(widget);
      }

      // Recursively handle child widgets (if any)
      if (
        widgetData.widgets &&
        Array.isArray(widgetData.widgets) &&
        widgetData.widgets.length > 0
      ) {
        await ASScreenLibrary.initializeWidgetTree(
          widgetData.widgets,
          screenRef,
          summary,
          component,
          widget
        );
      }
    }
  }

  static createASScreenFromDataSouce = async (
    scrInstance: ASScreen,
    scr: any
  ) => {
    scrInstance.setState(ASStateTypes.INITIALIZED);
    scrInstance.setId(scr?.id);
    scrInstance.setIsLoginRequired(scr?.isLoginRequired);
    (scr?.screenParams ?? []).forEach((param: any) => {
      const paramObject = param;
      const paramInstance = new ASScreenParameter();
      paramInstance.setId(paramObject.id);
      paramInstance.setDataType(paramObject.type);
      paramInstance.setName(paramObject.name);
      scrInstance.getScreenParams().addItem(paramInstance);
    });
    scrInstance.setTabIcon(scr?.tabIcon);
    scrInstance.setTabTitle(scr?.tabTitle);
    scrInstance.setType(scr?.type);
    scrInstance.setDisplayImage(scr?.displayImage);
    const srcMetadata = scr?.metadata;
    if (srcMetadata) {
      Object.entries(srcMetadata).forEach(([key, value]) => {
        scrInstance.setMetadata(key, value as string);
      });
    }

    if (scr?.options) {
      Object.keys(scr?.options).forEach((key) => {
        if (key === SCREEN_OPTIONS.SAFE_AREA) {
          scrInstance.useSafeArea(scr?.options[SCREEN_OPTIONS.SAFE_AREA]);
        } else if (key === SCREEN_OPTIONS.BACKGROUND_COLOR) {
          scrInstance.setBackgroundColor(
            scr?.options[SCREEN_OPTIONS.BACKGROUND_COLOR]
          );
        }
      });
    }

    //clear events and widgets
    scrInstance.clearEvents();
    scrInstance.getWidgetList().clear();

    const screenEvents = scr?.events ?? [];
    if (screenEvents.length > 0) {
      for (const event of screenEvents) {
        ASUtils.createMissingInstances(
          event?.eventHandlerType,
          event?.eventHandler
        );
        const eventInstance = scrInstance.setEvent(
          event?.event,
          event?.eventHandlerType,
          event?.eventHandler,
          event?.id
        );
        eventInstance.setId(event?.id);

        if (event?.dataMapping) {
          for (const key in event?.dataMapping) {
            if (event?.dataMapping.hasOwnProperty(key)) {
              const valueObject = event?.dataMapping[key];
              eventInstance.setDataMapping(key, valueObject?.value);
            }
          }
        }

        if (event?.errorMessage) {
          for (const key in event?.errorMessage) {
            if (event?.errorMessage.hasOwnProperty(key)) {
              eventInstance.setErrorMessage(key, event.errorMessage[key]);
            }
          }
        }
      }
    }

    const screenWidgets = scr?.widgets ?? [];
    if (screenWidgets) {
      await ASScreenLibrary.initializeWidgetTree(
        screenWidgets,
        scrInstance,
        false,
        undefined,
        null
      );
    }

    const screenComponents = scr?.components ?? [];
    if (screenComponents) {
      for (const component of screenComponents) {
        const {
          id,
          name,
          description,
          lastUpdatedTime,
          lastSavedTime,
          dataMapping,
        } = component;
        const scrComponent = scrInstance.addComponent(name);
        scrComponent.setId(id);
        scrComponent.setName(name);
        scrComponent.setDescription(description);
        scrComponent.setLastUpdatedTime(lastUpdatedTime);
        scrComponent.setLastSavedTime(lastSavedTime);
        scrComponent.setDataMapping(dataMapping);

        const compWidgets = component?.widgets;
        if (compWidgets) {
          await ASScreenLibrary.initializeWidgetTree(
            compWidgets,
            scrInstance,
            false,
            scrComponent,
            null
          );
        }
      }
    }

    //initialize screen data mapping
    if (scr?.dataMapping) {
      for (const key in scr?.dataMapping) {
        if (scr?.dataMapping.hasOwnProperty(key)) {
          scrInstance.setDataMapping(key, scr?.dataMapping[key]);
        }
      }
    }

    //initialize app bar config
    const appBarConfig = scr?.appbar;
    if (appBarConfig) {
      const appHeaderInstance = new ASAppHeader();
      appHeaderInstance.setId(appBarConfig.id);
      appHeaderInstance.setIsEnabled(false);
      appHeaderInstance.setTemplate(appBarConfig?.template);
      appHeaderInstance.setIsDefault(appBarConfig?.isDefault);

      //initializing app header styles
      for (const prop of appBarConfig.properties) {
        const property = new ASProperty();
        property.setName(prop?.name);
        property.setValue(prop?.value);
        property.setValueList(prop?.valueList);
        property.setIsStyleProp(prop?.isStyleProp);
        property.setType(prop?.type);
        property.setStyleProp(prop.styleProp);
        appHeaderInstance.getProperties().addItem(property);
      }

      //initializing back button info
      const backButton = appBarConfig.backButton;
      appHeaderInstance
        .getBackButton()
        .setIsEnabled(String(backButton?.isEnabled).toLowerCase() === "true");
      appHeaderInstance.getBackButton().setIcon(backButton?.icon);
      appHeaderInstance.getBackButton().setSize(backButton?.size);
      appHeaderInstance.getBackButton().setColor(backButton?.color);
      appHeaderInstance
        .getBackButton()
        .setIsLargerBackButton(
          String(backButton?.isLargerBackButton).toLowerCase() === "true"
        );

      //initializing app header info
      const headerTitle = appBarConfig.headerTitle;
      appHeaderInstance.setHeaderTitle(
        headerTitle.title,
        headerTitle.alignment
      );

      for (const prop of headerTitle.properties) {
        const property = new ASProperty();
        property.setName(prop?.name);
        property.setValue(prop?.value);
        property.setValueList(prop?.valueList);
        property.setIsStyleProp(prop?.isStyleProp);
        property.setType(prop?.type);
        property.setStyleProp(prop.styleProp);

        appHeaderInstance.getHeaderTitle().getProperties().addItem(property);
      }

      //initializing actions
      const actionItems = appBarConfig.actions;
      for (const action of actionItems) {
        const actionInstance = new ASAppHeaderAction();
        actionInstance.setId(action?.id);
        actionInstance.setAlignment(action?.alignment);
        actionInstance.setColor(action?.color);
        actionInstance.setIcon(action?.icon);
        actionInstance.setSize(action?.size);

        for (const event of action.events) {
          ASUtils.createMissingInstances(
            event?.eventHandlerType,
            event?.eventHandler
          );
          const eventInstance = actionInstance.setEvent(
            event?.event,
            event?.eventHandlerType,
            event?.eventHandler
          );
          eventInstance.setId(event?.id);

          if (event?.dataMapping) {
            for (const key in event?.dataMapping) {
              if (event?.dataMapping.hasOwnProperty(key)) {
                const valueObject = event?.dataMapping[key];
                eventInstance.setDataMapping(key, valueObject?.value);
              }
            }
          }
        }
        appHeaderInstance.getActions().addItem(actionInstance);
      }

      scrInstance.assignAppHeader(appHeaderInstance);
    }

    const testTestSuitedata = scr?.testSuite;
    if (testTestSuitedata) {
      scrInstance.getTestSuite().setDescription(testTestSuitedata.description);
      scrInstance.getTestSuite().setId(testTestSuitedata.id);
      scrInstance
        .getTestSuite()
        .setLastUpdatedTime(testTestSuitedata.lastUpdatedTime);
      scrInstance
        .getTestSuite()
        .setScreenId(testTestSuitedata.screenId ?? scr?.id);
      scrInstance.getTestSuite().setDescription(testTestSuitedata.description);
      scrInstance.getTestSuite().setStatus(testTestSuitedata.status);
      testTestSuitedata.preconditions?.forEach((precondition: any) => {
        // Since launch app is added by default
        if (precondition.action !== ASTestCaseQueryAction.launchApp) {
          scrInstance
            .getTestSuite()
            .addPreCondition(precondition.action, precondition.description);
        }
      });
      testTestSuitedata.testCases?.forEach((testcase: any) => {
        const testCase = new ASTestCase();
        testCase.setId(testcase.id);
        testCase.setTitle(testcase.title);
        testCase.setWidgetId(testcase.widgetId);
        testCase.setTestReport(
          testcase.testReport?.status,
          testcase.testReport?.error
        );
        testcase.testData?.forEach((td: any) => {
          testCase.addTestData(td.name, td.type, td.value);
        });
        testcase.steps?.forEach((ts: any) => {
          const step = new ASTestStep();
          step.setAction(ts.action);
          step.setElement(ts.element);
          step.setType(ts.type);
          step.setValue(ts.value);
          step.setEnvVar(ts.envVar);
          step.setWidgetId(ts.widgetId);
          step.setWaitForElement(ts.waitForElement);
          step.setDelay(ts.delay);
          step.setTimeout(ts.timeout);
          step.setOptional(ts.optional);
          step.setId(ts.id);
          step.setDescription(ts.description);
          step.setRetry(ts.retry);
          step.setScreenshot(ts.screenshot);
          step.setDismissKeyboard(ts.dismissKeyboard);
          testCase.addStep(step);
        });

        scrInstance.getTestSuite().addTestCase(testCase);
      });
    }

    scrInstance.setState(ASStateTypes.LOADED);
    return scrInstance;
  };

  private async fetchAllScreenForTemplate(
    type: ASScreenTemplateTypes,
    summary: boolean = true
  ) {
    let pageNumber = 1;
    const pageSize = 10;
    let moreData = true;
    const result: ASScreen[] = [];

    while (moreData) {
      const data = await this.fetchNextScreen({
        paginationOptions: { pageNumber, pageSize },
        type,
        summary,
      });
      data && result.push(...data);

      // Check if there is more data
      moreData = ASUtils.hasMoreData(
        pageSize,
        pageNumber,
        type === ASScreenTemplateEnum.SCREEN_TEMPLATE
          ? this.totalRecordsScreenTemplate
          : this.totalRecordsLayoutTemplate
      );

      // Move to the next page
      pageNumber++;
    }
    return result;
  }
}

export default ASScreenLibrary.getInstance();
