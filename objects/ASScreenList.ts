import { ASAppHeader } from "./app-header/ASAppHeader";
import { ASAppHeaderAction } from "./app-header/ASAppHeaderAction";
import { ASObjectList } from "./ASObjectList";
import { ASProperty } from "./ASProperty";
import { ASScreen, NavigationTypes } from "./ASScreen";
import { ASScreenComponent } from "./ASScreenComponent";
import { ASScreenParameter } from "./ASScreenParameter";
import { SCREEN_OPTIONS } from "./assets/constants";
import { ASWidget } from "./ASWidget";
import { ASWidgetFactory } from "./ASWidgetFactory";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ASDependencyNode } from "./dependency-graph/ASDependencyGraph";
import { ERROR_MESSAGES, Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";
import { ASUtils } from "./main/ASUtils";
import { ASStateTypes } from "./main/enums";
import { ASTestCase } from "./test-suite/ASTestCase";
import { ASTestStep } from "./test-suite/ASTestStep";

export class ASScreenList extends ASObjectList<ASScreen> {
  private pageNumber: number = 0;
  private summaryPageNumber: number = 0;
  private pageSize: number;
  private totalRecords: number;

  public getScreensByNavigationType = (
    navigationType: NavigationTypes
  ): ASScreen[] => {
    // const screens = this.filterItems("getNavigationType", navigationType);
    const screens = this.getItems().filter(
      (item) => item.getNavigationType() === navigationType
    );
    return screens;
  };

  public getScreenGroupNameList = (): string[] => {
    const groupNameList: string[] = [];

    for (const scr of this.getItems()) {
      if (!groupNameList.includes(scr.getGroupName()) && scr.getGroupName()) {
        groupNameList.push(scr.getGroupName());
      }
    }

    return groupNameList;
  };

  public getScreensByGroup = (tabGroup: string): ASScreen[] => {
    return this.getItems().filter((item) => item.getGroupName() === tabGroup);
  };

  public isAllRecordsFetched = (): boolean => {
    if (this.totalRecords === 0) {
      return true;
    }

    if (!this.pageNumber || !this.pageSize || !this.totalRecords) {
      return false;
    }
    return this.pageNumber * this.pageSize >= this.totalRecords;
  };

  public isAllSummaryRecordsFetched = (): boolean => {
    if (this.totalRecords === 0) {
      return true;
    }

    if (!this.summaryPageNumber || !this.pageSize || !this.totalRecords) {
      return false;
    }
    return this.summaryPageNumber * this.pageSize >= this.totalRecords;
  };

  public getPageSize = (): number => {
    return this.pageSize;
  };

  public getTotalRecords = (): number => {
    return this.totalRecords;
  };

  public getPageNumber = (): number => {
    return this.pageNumber;
  };

  private incrementPageNumber = (): number => {
    this.pageNumber++;
    return this.pageNumber;
  };

  private incrementSummaryPageNumber = (): number => {
    this.summaryPageNumber++;
    return this.summaryPageNumber;
  };

  public getSummaryPageNumber = (): number => {
    return this.summaryPageNumber;
  };

  public fetchNextScreens = async (
    summary: boolean = false,
    pageSize?: number,
    sort?: string,
    screenIds?: any[]
  ): Promise<ASScreen[]> => {
    try {
      const appId = AppStudioSDK.getAppManager().getCurrentApp().getId();
      const client = await AppStudioSDK.getApiClient();
      const endpoint = summary
        ? `/apps/${appId}/screens/-/summaries`
        : `/apps/${appId}/screens`;

      let queryString = pageSize ? `pageSize=${pageSize}` : "";
      queryString += `&pageNumber=${
        screenIds
          ? 1
          : summary
          ? this.incrementSummaryPageNumber()
          : this.incrementPageNumber()
      }`;
      queryString += sort ? `&sort=${sort}` : "";
      queryString += Array.isArray(screenIds)
        ? `&screenIds=${screenIds
            .map((screen_id) => {
              return screen_id.id;
            })
            .join(",")}`
        : "";

      const { data } = await client.callApi(
        "GET",
        `${endpoint}?${queryString}`
      );

      const screens = data?.data || [];

      for (const screenDetail of screens) {
        AppStudioSDK.setAppState(ASStateTypes.INITIALIZED);
        let screen = this.getItemById(screenDetail?.id);
        if (!screen) {
          screen = new ASScreen(screenDetail?.name);
          screen.setId(screenDetail?.id);
          screen.setState(ASStateTypes.INITIALIZED);
          this.addItem(screen);
          screen.setDependencyGraph(
            AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph()
          );
          screen.getDependencyGraph().addDependencyNode(
            new ASDependencyNode({
              id: screen.getId(),
              type: "SCREEN",
            })
          );
        }

        if (summary) {
          screen.setId(screenDetail?.id);
          screen.setNavigationType(screenDetail?.navigationType);
          screen.setFirstScreen(screenDetail?.firstScreen);
          screen.setName(screenDetail?.name);
          if (screenDetail?.groupName) {
            const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
            const navigator = currentApp
              .getBottomTabNavigators()
              .getItemById(screenDetail?.groupName);
            screen.setGroupName(navigator?.getName() || "default");
          }
          if (screenDetail?.events) {
            for (const event of screenDetail?.events) {
              ASUtils.createMissingInstances(
                event?.eventHandlerType,
                event?.eventHandler
              );
              const eventInstance = screen.setEvent(
                event?.event,
                event?.eventHandlerType,
                event?.eventHandler,
                event?.id
              );
              eventInstance.setId(event?.id);
            }
          }

          const screenWidgets = screenDetail?.widgets;
          if (screenWidgets) {
            await this.initializeWidgetTree(screenWidgets, screen, true);
          }
          screen.setState(ASStateTypes.PARTIALLY_LOADED);

          AppStudioSDK.getHistoryManager().addSnapshot(
            "",
            screen.getPayload(),
            screen.getId()
          );
        }
      }
      AppStudioSDK.setAppState(ASStateTypes.LOADED);
      this.pageSize = data?.paging?.pageSize;
      this.totalRecords = data?.paging?.totalRecords;
      return summary ? this.getItems() : await this.fetchScreenByIds(screens);
    } catch (e) {
      throw throwError(e, Error_Name.FTCH_SCR_ERR);
    } finally {
      AppStudioSDK.setAppState(ASStateTypes.LOADED);
    }
  };

  public fetchScreenByIds = async (screenIdData: any[]) => {
    try {
      const screensArr: ASScreen[] = [];
      for (const screenId of screenIdData) {
        AppStudioSDK.setAppState(ASStateTypes.INITIALIZED);
        const client = await AppStudioSDK.getApiClient();
        const { data } = await client.callApi(
          "GET",
          `/screens/${screenId?.id}`
        );

        const scr = data?.data;
        const scrInstance = this.isItemExist(scr.id)
          ? this.getItemById(scr.id)!
          : new ASScreen(scr.name);
        scrInstance.setState(ASStateTypes.INITIALIZED);
        scrInstance.setId(scr?.id);
        scrInstance.setName(scr.name);
        scrInstance.setNavigationType(scr?.navigationType);
        if (scr?.groupName) {
          const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
          const navigator = currentApp
            .getBottomTabNavigators()
            .getItemById(scr?.groupName);
          scrInstance.setGroupName(navigator?.getName() || "default");
        }
        scrInstance.setIsLoginRequired(scr?.isLoginRequired);
        scrInstance.setFirstScreen(scr?.initRoute || scr?.firstScreen);

        //clearing screen parameters array. this can be duplicated when designer background fetching the screen data
        scrInstance.getScreenParams().clear();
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

        const screenEvents = scr?.events;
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
              // ASUtils.createMissingInstances(
              //   event?.eventHandlerType,
              //   event?.eventHandler
              // );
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

        const screenWidgets = scr?.widgets;
        if (screenWidgets) {
          await this.initializeWidgetTree(
            screenWidgets,
            scrInstance,
            false,
            undefined,
            null
          );
        }

        const screenComponents = scr?.components;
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
              await this.initializeWidgetTree(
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
            .setIsEnabled(
              String(backButton?.isEnabled).toLowerCase() === "true"
            );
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

            appHeaderInstance
              .getHeaderTitle()
              .getProperties()
              .addItem(property);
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

        const testSuiteId = scr?.testSuite?.id;

        if (testSuiteId) {
          const { data: testSuiteDetailResponse } = await client.callApi(
            "GET",
            `/test-suites/${testSuiteId}`
          );
          const testTestSuitedata = testSuiteDetailResponse.data;

          if (testTestSuitedata) {
            scrInstance
              .getTestSuite()
              .setDescription(testTestSuitedata.description);
            scrInstance.getTestSuite().setId(testTestSuitedata.id);
            scrInstance
              .getTestSuite()
              .setLastUpdatedTime(testTestSuitedata.lastUpdatedTime);
            scrInstance
              .getTestSuite()
              .setScreenId(testTestSuitedata.screenId ?? scr?.id);
            scrInstance
              .getTestSuite()
              .setDescription(testTestSuitedata.description);
            scrInstance.getTestSuite().setStatus(testTestSuitedata.status);
            testTestSuitedata.preconditions?.forEach((precondition: any) => {
              scrInstance
                .getTestSuite()
                .addPreCondition(
                  precondition.action,
                  precondition.description,
                  precondition.testCaseId
                );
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
              testCase.setType(testcase.type);
              testCase.setDisplayTcId(testcase.displayTcId);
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
        }
        scrInstance.setState(ASStateTypes.LOADED);
        screensArr.push(scrInstance);

        if (!this.isItemExist(scrInstance.getId())) {
          this.addItem(scrInstance);
          scrInstance.setDependencyGraph(
            AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph()
          );
          scrInstance.getDependencyGraph().addDependencyNode(
            new ASDependencyNode({
              id: scrInstance.getId(),
              type: "SCREEN",
            })
          );
        }

        //create snapshot
        const payload = await scrInstance.getPayload();
        AppStudioSDK.getHistoryManager().addSnapshot(
          "",
          payload,
          scrInstance.getId()
        );
      }
      AppStudioSDK.setAppState(ASStateTypes.LOADED);
      return screensArr;
    } catch (e) {
      throw throwError(e, Error_Name.FETCH_SCR_ID_ERR);
    } finally {
      AppStudioSDK.setAppState(ASStateTypes.LOADED);
    }
  };

  private async initializeWidgetTree(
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
        await this.initializeWidgetTree(
          widgetData.widgets,
          screenRef,
          summary,
          component,
          widget
        );
      }
    }
  }

  public getFirstScreen = () => {
    return this.getItems().find((item) => item.getFirstScreen());
  };

  public delete = async (id: string) => {
    const screenInstance = this.getItemById(id);

    if (!screenInstance) {
      throw new Error(ERROR_MESSAGES.INCORRECT_SCREEN_ID);
    }

    const screenDependengyGraph = screenInstance
      .getDependencyGraph()
      .getItemById(id);
    const screenIncomings = screenDependengyGraph?.getIncoming();
    const isReferencingDependencyExist =
      screenIncomings?.find(
        (incomingNode) => incomingNode.getType() === "reference"
      ) !== undefined;

    if (isReferencingDependencyExist) {
      throw new Error(
        ERROR_MESSAGES.DELETE_ERR_DATA_MAPPING_INCLUDED.replace(
          "${name}",
          screenInstance?.getName() || ""
        ).replace("${type}", "screen")
      );
    }

    try {
      const client = await AppStudioSDK.getApiClient();
      const payload = screenInstance
        .getDependencyGraph()
        .getItemById(id)
        ?.getIncoming();
      await client.callApi(
        "POST",
        `/screens/${id}/delete-dependencies`,
        payload
      );
      // Handle removal
      screenInstance.getDependencyGraph().removeDependencyNode(id);
      if (screenInstance.getNavigationType() === "tab") {
        const bottomTabNavigator = AppStudioSDK.getAppManager()
          .getCurrentApp()
          .getBottomTabNavigators()
          .getItemByName(screenInstance.getGroupName())!;

        if (bottomTabNavigator) {
          bottomTabNavigator
            .getTabs()
            .deleteItemByName(screenInstance.getName());
        }
      }
      this.deleteItemById(id);
    } catch (err) {
      throw new Error(
        ERROR_MESSAGES.SCREEN_DELETE_ERROR.replace(
          "${name}",
          screenInstance?.getName() || ""
        )
      );
    }
  };
}
