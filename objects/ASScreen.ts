import { ASConfigObject } from "./ASConfigObject";
import { ASObject } from "./ASObject";
import { ASScreenComponentList } from "./ASScreenComponentList";
import { ASWidgetList } from "./ASWidgetList";
import { ASWidget } from "./ASWidget";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { throwError } from "./error-handler/ErrorHandler";
import { ERROR_MESSAGES, Error_Name } from "./error-handler/ErrorConstants";
import { compare } from "fast-json-patch";
import { ASEvent } from "./ASEvent";
import { ASScreenComponent } from "./ASScreenComponent";
import { ASStateTypes, AttributeValidateTypes } from "./main/enums";
import { ASDataMappingValidator } from "./ASDataMappingValidator";
import { ASWidgetTypes } from "./main/enums";
import {
  ASDataTypes,
  ASEventHandlerTypes,
  ASScreenTemplateTypes,
  EventTypes,
  TestData,
} from "./main/types";
import ASWidgetLibrary from "./main/ASWidgetLibrary";
import { SCREEN_OPTIONS } from "./assets/constants";
import { ASObjectList } from "./ASObjectList";
import { ASAppHeader } from "./app-header/ASAppHeader";
import { ASTestSuite } from "./test-suite/ASTestSuite";
import { ASScreenLibrary } from "./main/ASScreenLibrary";
import { ASScreenTestCaseGenerator } from "./test-suite/ASScreenTestCaseGenerator";
import { ASUtils } from "./main/ASUtils";
import { ASScreenParameter } from "./ASScreenParameter";
import { ASDependencyNode } from "./dependency-graph/ASDependencyGraph";
// import { randomUUID } from "crypto";

export type NavigationTypes = "stack" | "tab";

export class ASScreen extends ASObject {
  private navigationType: NavigationTypes;
  private isLoginRequired: boolean;
  private firstScreen: boolean; //initRoute
  private screenParams: ASObjectList<ASScreenParameter> = new ASObjectList();
  private tabIcon: string;
  private components: ASScreenComponentList = new ASScreenComponentList();
  private widgetList: ASWidgetList = new ASWidgetList();
  private dataMapping: ASConfigObject = {};
  private tabTitle: string;
  private groupName: string;
  private events: ASObjectList<ASEvent> = new ASObjectList();
  private options: ASConfigObject = {};
  private appHeader: ASAppHeader | null;
  private testSuite: ASTestSuite = new ASTestSuite();
  private metadata: ASConfigObject = {};
  private type: ASScreenTemplateTypes;
  private displayImage: string;

  constructor(name: string, type?: ASScreenTemplateTypes) {
    super();
    this.setName(name);
    if (type) {
      this.setType(type);
    }
    this.setDefaults();
  }

  private setDefaults = (): void => {
    this.setNavigationType("stack");
    this.setIsLoginRequired(false);
    this.setFirstScreen(false);
    this.setLastUpdatedTime();
    this.useSafeArea(true);
  };

  public getMetadata() {
    return this.metadata;
  }

  public setMetadata(attribute: string, value: string) {
    this.metadata[attribute] = value;
  }

  public getType() {
    return this.type;
  }

  public setType(type: ASScreenTemplateTypes) {
    this.type = type;
  }

  public getDisplayImage() {
    return this.displayImage;
  }

  public setDisplayImage(displayImage: string) {
    this.displayImage = displayImage;
  }

  public getTabTitle = () => {
    return this.tabTitle;
  };

  public setTabTitle = (tabTitle: string) => {
    this.tabTitle = tabTitle;
  };

  public setGroupName = (groupName: string) => {
    try {
      if (this.getNavigationType() !== "tab") {
        throw new Error(ERROR_MESSAGES.NAVIGATION_TYPE_ERROR);
      }

      const currentApp = AppStudioSDK.getAppManager().getCurrentApp();

      const navigator = currentApp
        .getBottomTabNavigators()
        .getItemByName(groupName);

      if (!navigator) {
        throw new Error(ERROR_MESSAGES.INVALID_BOTTOM_NAVIGATOR);
      } else {
        const isScreenExist = Array.from(navigator.getTabs()).includes(
          this.getName()
        );
        if (!isScreenExist) {
          navigator.addTabs(this.getName());
        }

        if (
          this.groupName &&
          this.groupName !== "" &&
          this.groupName !== groupName
        ) {
          const previousNavigator = currentApp
            .getBottomTabNavigators()
            .getItemByName(this.groupName);
          previousNavigator?.getTabs().deleteItemByName(this.getName());
        }

        this.groupName = navigator.getId();
      }
    } catch (err) {
      throw throwError(err, Error_Name.SET_GRP_NME_ERR);
    }
  };

  public getGroupName = () => {
    const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
    const navigator = currentApp
      .getBottomTabNavigators()
      .getItemById(this.groupName);
    return navigator?.getName() || "";
  };

  public getScreenName = () => {
    return this.name;
  };

  public useSafeArea = (enableSafeArea: boolean) => {
    this.options[SCREEN_OPTIONS.SAFE_AREA] = enableSafeArea;
  };

  public getSafeArea = (): boolean => {
    return this.options[SCREEN_OPTIONS.SAFE_AREA] as boolean;
  };

  private isValidHexColor = (hex: string) => {
    // Check if the string matches the hex color pattern
    const hexColorPattern =
      /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/;
    return hexColorPattern.test(hex);
  };

  public setBackgroundColor = (color: string) => {
    if (this.isValidHexColor(color)) {
      this.options[SCREEN_OPTIONS.BACKGROUND_COLOR] = color;
    } else {
      throwError(
        ERROR_MESSAGES.COLOR_CODE_INVALID,
        Error_Name.SET_SCR_BCKGRND_CLR
      );
    }
  };

  public getBackgroundColor = () => {
    return this.options[SCREEN_OPTIONS.BACKGROUND_COLOR];
  };

  public setFirstScreen = (firstScreen: boolean) => {
    if (this.type) {
      return;
    }
    try {
      const currentApp = AppStudioSDK.getAppManager().getCurrentApp();

      if (firstScreen) {
        const checkFirstScreenAvailable = currentApp
          .getScreenList()
          .getFirstScreen();
        if (
          checkFirstScreenAvailable &&
          checkFirstScreenAvailable.getName() !== this.getName()
        ) {
          throw new Error(
            ERROR_MESSAGES.FIRST_SCR_ALREADY_DEFINED.replace(
              "${name}",
              checkFirstScreenAvailable.getName()
            )
          );
        } else {
          this.firstScreen = firstScreen;
        }
      }
      this.firstScreen = firstScreen;
    } catch (err) {
      throw throwError(err, Error_Name.SET_FIRST_SCR_ERR);
    }
  };

  public getFirstScreen = () => {
    return this.firstScreen;
  };

  public getId = () => {
    return this.id;
  };

  public setId = (id: string) => {
    this.id = id;
    this.testSuite.setScreenId(id);
  };

  public getNavigationType = () => {
    return this.navigationType;
  };

  public setNavigationType = (
    navigationType: NavigationTypes,
    tabTitle?: string
  ) => {
    this.navigationType = navigationType;

    if (tabTitle) {
      this.tabTitle = tabTitle;
    }

    if (navigationType === "stack") {
      if (this.groupName) {
        const currentBottomTabNavigator = AppStudioSDK.getAppManager()
          .getCurrentApp()
          .getBottomTabNavigators()
          .getItemById(this.groupName);

        currentBottomTabNavigator?.getTabs().deleteItemByName(this.name);

        this.groupName = "";
        this.tabTitle = "";
      }
    }

    if (navigationType === "tab") {
      this.setGroupName("default");
    }
  };

  public getScreenParams = () => {
    return this.screenParams;
  };

  public setScreenParams = (screenParams: ASObjectList<ASScreenParameter>) => {
    this.screenParams = screenParams;
  };

  public addScreenParams = (paramName: string, paramType: ASDataTypes) => {
    const isItemExist = this.screenParams.isItemExist(paramName);
    if (isItemExist) {
      throw new Error(
        ERROR_MESSAGES.SCR_PARAM_EXIST.replace("${param}", paramName)
      );
    }
    const param = new ASScreenParameter();
    param.setName(paramName);
    param.setDataType(paramType);
    this.screenParams.addItem(param);
    return param;
  };

  public removeScreenParam = async (id: string) => {
    const screenParamInstance = this.screenParams.getItemById(id);

    try {
      if (!screenParamInstance) {
        throw new Error(ERROR_MESSAGES.INCORRECT_SCR_PARAM_ID);
      }

      // Delete the dependency tree for that param as well
      const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
      const dependencyGraph = this.getDependencyGraph().getItemById(this.id);
      const incomings = dependencyGraph?.getIncoming();
      const outgoings = dependencyGraph?.getOutgoing();

      const isReferencesExist = outgoings?.find(
        (outgoing) =>
          outgoing.getTarget() === id ||
          outgoing.getDataMapping().find((dtMap) => dtMap.getFactor() === id)
      );

      if (isReferencesExist) {
        throw new Error(
          ERROR_MESSAGES.DELETE_SCR_PARAM_DATA_MAPPING_INCLUDED.replace(
            "${name}",
            screenParamInstance.getName()
          )
        );
      }

      const client = await AppStudioSDK.getApiClient();
      await client.callApi(
        "POST",
        `/screen-parameters/${id}/delete-dependencies`,
        this.getDependencyGraph().getItemById(this.id)?.getIncoming()
      );

      incomings?.forEach((incoming) => {
        const source = incoming.getSource();
        const connection = incoming.getConnection();
        const dataMapping = incoming.getDataMapping();
        const widgetId = incoming.getWidget();
        const sourceDependencyGraph =
          this.getDependencyGraph().getItemById(source);
        const sourceType = sourceDependencyGraph?.getType();

        dataMapping.forEach((dtMap) => {
          if (dtMap.getKey() === id) {
            switch (sourceType) {
              case "SCREEN":
                {
                  const sourceScreen = currentApp
                    .getScreenList()
                    .getItemById(source);
                  if (widgetId) {
                    const widget = sourceScreen
                      ?.getWidgetList()
                      .getItemById(widgetId);
                    const event = widget
                      ?.getEvents()
                      .find((event) => event.getId() === connection.getId());
                    event?.removeDataMapping(dtMap.getKey(), true);
                    AppStudioSDK.getHistoryManager().addSnapshot(
                      "",
                      sourceScreen?.getPayload(),
                      sourceScreen?.getId()
                    );
                  } else {
                    const event = sourceScreen
                      ?.getEvents()
                      .find((event) => event.getId() === connection.getId());
                    event?.removeDataMapping(dtMap.getKey(), true);
                    AppStudioSDK.getHistoryManager().addSnapshot(
                      "",
                      sourceScreen?.getPayload(),
                      sourceScreen?.getId()
                    );
                  }
                }
                break;
              case "WORKFLOW":
                {
                  const sourceWorkflow = currentApp
                    .getWorkflowMappingList()
                    .getItemById(source);
                  const event = sourceWorkflow
                    ?.getEvents()
                    .find((event) => event.getId() === connection.getId());
                  event?.removeDataMapping(dtMap.getKey(), true);
                }
                break;
              case "BRANCH": {
                const sourceBranch = currentApp
                  .getBranchList()
                  .getItemById(source);
                const expression = sourceBranch
                  ?.getexpressions()
                  .find(
                    (expression) => expression.getId() === connection.getId()
                  );
                expression?.getAction().removeDataMapping(dtMap.getKey(), true);
              }
            }
          }
        });
      });
      this.screenParams.deleteItemById(id);
      AppStudioSDK.getHistoryManager().addSnapshot(
        "",
        this.getPayload(),
        this.getName()
      );
    } catch (error) {
      throwError(error, Error_Name.SCR_PARAMETER_DLT_ERR);
    }
    return this.screenParams;
  };

  public getTabIcon = () => {
    return this.tabIcon;
  };

  public setTabIcon = (tabIcon: string) => {
    this.tabIcon = tabIcon;
  };

  public getIsLoginRequired = () => {
    return this.isLoginRequired;
  };

  public setIsLoginRequired = (isLoginRequired: boolean) => {
    this.isLoginRequired = isLoginRequired;
  };

  public addComponent = (componentName: string) => {
    const component = new ASScreenComponent();
    component.setName(componentName);
    this.getComponentList().addItem(component);
    return component;
  };

  public getComponentList = () => {
    return this.components;
  };

  public removeComponent = (componentName: string) => {
    this.getComponentList().deleteItemByName(componentName);
  };

  public getWidgetList = () => {
    return this.widgetList;
  };

  public getDataMapping = (decode: boolean = true) => {
    if (decode) {
      const result: ASConfigObject = {};
      for (const key in this.dataMapping) {
        if (this.dataMapping.hasOwnProperty(key)) {
          const value = this.dataMapping[key];
          const decoded = ASUtils.decodeDataMapping(
            key,
            value,
            undefined,
            this,
            true
          );
          const decodedKey = decoded.attribute;
          if (decodedKey && decoded.dataMap !== undefined) {
            result[decodedKey] = decoded.dataMap;
          }
        }
      }
      return result;
    }
    return this.dataMapping;
  };

  // public setDataMapping = (dataMap: ASConfigObject) => {
  //   this.dataMapping = dataMap;
  // };

  public setDataMapping = (attribute: string, value: string) => {
    if (ASUtils.isDataMappingEncoded(attribute, value)) {
      this.dataMapping = {
        ...this.dataMapping,
        [attribute]: value,
      };

      const widget = this.getWidgetList().getItemById(attribute)!;

      this.getDependencyGraph().addDataMappingReferences(
        this.getId(),
        attribute,
        value,
        widget,
        "widget"
      );
      return;
    }
    try {
      if (
        this.getState() !== ASStateTypes.INITIALIZED &&
        this.getState() !== ASStateTypes.PARTIALLY_LOADED
      ) {
        const dataMappingValidator = new ASDataMappingValidator();
        dataMappingValidator.validateDataMapping(
          attribute,
          value,
          AttributeValidateTypes.WIDGET,
          [this]
        );
      }

      const encodeDataMapping = ASUtils.encodeDataMapping(
        attribute,
        value,
        undefined,
        this,
        true
      );

      if (encodeDataMapping.attribute in this.dataMapping) {
        this.removeDataMapping(attribute);
      }

      this.dataMapping = {
        ...this.dataMapping,
        [encodeDataMapping.attribute]: encodeDataMapping.dataMap,
      };

      const widget = this.getWidgetList().getItemById(
        encodeDataMapping.attribute
      )!;
      this.getDependencyGraph().addDataMappingReferences(
        this.getId(),
        encodeDataMapping.attribute,
        encodeDataMapping.dataMap,
        widget,
        "widget"
      );
    } catch (err) {
      // AppStudioSDK.getAppManager().getCurrentApp().downloadAppDefinition();
      throwError(err, Error_Name.SET_DATA_MAPPING_ERR);
    }
  };

  public removeDataMapping = (attribute: string, encoded: boolean = false) => {
    const widget = encoded
      ? attribute
      : this.getWidgetList().getItemByName(attribute)?.getId();
    const widgetInstance = encoded
      ? this.getWidgetList().getItemById(attribute)
      : this.getWidgetList().getItemByName(attribute);

    if (widget && widgetInstance) {
      const dataMap = this.dataMapping[widget] as any;
      delete this.dataMapping[widget];
      this.getDependencyGraph().removeDataMappingReferences(
        this.getId(),
        widget,
        dataMap,
        widgetInstance,
        "widget"
      );
    } else {
      throw new Error(
        ERROR_MESSAGES.MAP_NAME_NT_FND.replace("${key}", attribute)
      );
    }
  };

  public addWidget = async (
    widgetType: string,
    label?: string,
    name?: string
  ) => {
    if (this.getWidgetList().getLength() > 0) {
      const rootContainer = this.getWidgetList().getRootContainer();
      const formContainer = this.getWidgetList().isFormWidgetExist();
      let widget: ASWidget;
      if (formContainer) {
        widget = await formContainer.addWidget(widgetType, label, name);
      } else {
        widget = await rootContainer.addWidget(widgetType, label, name);
      }

      widget.setDependencyGraph(this.getDependencyGraph());
      return widget;
    } else {
      // const widgetName = generateWidgetName(ASWidgetTypes.AS_CONTAINER);
      const rootWidget: ASWidget = await ASWidgetLibrary.cloneBaseWidget(
        ASWidgetTypes.AS_CONTAINER
      );
      // rootWidget.setName(widgetName);
      rootWidget.setOrder(0);
      rootWidget.setScreenRef(this);
      rootWidget.setDependencyGraph(this.getDependencyGraph());
      const labelWidget = await rootWidget.addWidget(widgetType, label, name);
      this.getWidgetList().addItem(rootWidget);

      return labelWidget;
    }
  };

  public calculateDiff = (payload: string) => {
    const snapshot = AppStudioSDK.getHistoryManager().getSnapshots()[
      this.getId()
    ] as ASConfigObject;
    // const widgetsList = snapshot.widgetList as ASConfigObject;
    //needs to check with Thanh
    const previousPayload = {
      name: snapshot.name,
      screenName: snapshot.screenName,
      widgets: [],
      navigationType: snapshot.navigationType,
      firstScreen: snapshot.firstScreen,
      isLoginRequired: snapshot.isLoginRequired,
      dataMapping: snapshot.dataMapping,
      tabIcon: snapshot.tabIcon,
      screenParams: snapshot.screenParams,
      tabTitle: snapshot.tabTitle,
      groupName: snapshot.groupName,
      events: snapshot.events,
      metadata: snapshot.metadata,
      displayImage: snapshot.displayImage,
      type: snapshot.type,
    };
    const currentPayloadToJson = JSON.parse(payload);
    const diff = compare(previousPayload, currentPayloadToJson);

    return diff;
  };

  public save = async (templateName?: string) => {
    try {
      const client = await AppStudioSDK.getApiClient();
      if (this.id) {
        const payload = this.getPayload();

        const jsonDiff = this.calculateDiff(JSON.stringify(payload));
        if (jsonDiff && jsonDiff.length > 0) {
          await client.callApi("PATCH", `/screens/${this.getId()}`, jsonDiff);
        }

        AppStudioSDK.getHistoryManager().addSnapshot("", payload, this.getId());
      } else {
        const appManager = AppStudioSDK.getAppManager();
        const currentApp = appManager ? appManager.getCurrentApp() : undefined;
        const payload = this.getPayload();
        if (currentApp) {
          // If there is a current app -> We're creating a screen in the app
          // -> If there is a template, we must init the screen base on the template returned data
          // -> If there is NO template, we're creating a screen without any information
          const appId = currentApp.getId();
          const { data } = await client.callApi(
            "POST",
            `/apps/${appId}/screen`,
            { ...payload, templateName }
          );
          this.setId(data?.data?.screen?.id);
          if (templateName) {
            let templateScreen = new ASScreen(
              data?.data?.screen?.name,
              data?.data?.screen?.type
            );

            templateScreen = await ASScreenLibrary.createASScreenFromDataSouce(
              templateScreen,
              data?.data?.screen
            );
            templateScreen.setDependencyGraph(
              AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph()
            );

            this.widgetList = templateScreen.widgetList;
            this.screenParams = templateScreen.screenParams;
            this.components = templateScreen.components;
            this.dataMapping = templateScreen.dataMapping;
            this.events = templateScreen.events;
            this.options = templateScreen.options;
            this.appHeader = templateScreen.appHeader;
            this.testSuite = templateScreen.testSuite;
            this.metadata = templateScreen.metadata;
            this.displayImage = templateScreen.displayImage;
          }
          this.testSuite.setScreenId(this.getId());
          this.testSuite.setDescription(`E2E tests for ${this.getName()}`);
          //create snapshot
          AppStudioSDK.getHistoryManager().addSnapshot(
            "",
            payload,
            this.getId()
          );
        } else {
          // If can't find current app -> We're creating a screen template
          const { data } = await client.callApi("POST", "/screens", payload);
          this.setId(data?.data?.screen?.id);
          this.testSuite.setScreenId(this.getId());
          this.testSuite.setDescription(`E2E tests for ${this.getName()}`);
        }
      }
    } catch (e) {
      throw throwError(e, Error_Name.SVE_SCR_ERR);
    }
  };

  public setEvent = (
    eventType: EventTypes,
    handlerType: ASEventHandlerTypes,
    handler: string,
    eventId: string = ""
  ): ASEvent => {
    const event = new ASEvent(eventType, handlerType, handler);
    event.addScreenRef(this);
    event.setParentRef(this);
    eventId && event.setId(eventId);
    this.events.addItem(event);
    this.getDependencyGraph().addEventReference(this.getId(), event, "direct");
    return event;
  };

  public getEvents = (): ASEvent[] => {
    return Array.from(this.events);
  };

  public removeEvent = (id: string) => {
    const event = this.events.getItemById(id);
    event && this.getDependencyGraph().removeEventConnectionNode(event);
    this.events.deleteItemById(id);
  };

  public getPayload = () => {
    // const widgetsArr: ASWidget[] = Array.from(this.getWidgetList());
    const widgetListPayload = this.getWidgetList().getPayload();
    const payload = {
      name: this.name,
      screenName: this.name,
      widgets: widgetListPayload,
      navigationType: this.navigationType,
      firstScreen: this.firstScreen,
      isLoginRequired: this.isLoginRequired,
      dataMapping: this.dataMapping,
      tabIcon: this.tabIcon,
      screenParams: Array.from(this.screenParams).map((param) => ({
        id: param.getId(),
        name: param.getName(),
        type: param.getDataType(),
      })),
      tabTitle: this.tabTitle,
      groupName: this.groupName,
      options: this.options,
      events: Array.from(this.events).map((event) => ({
        id: event.getId(),
        event: event.getEvent(),
        eventHandlerType: event.getEventHandlerType(),
        eventHandler: event.getEventHandlerId(),
        dataMapping: event.getDataMapping(false),
        errorMessage: event.getErrorMessage(),
      })),
      metadata: this.metadata,
      type: this.type,
      displayImage: this.displayImage,
    };
    return payload;
  };

  public clearEvents = () => {
    this.events.clear();
  };

  public getScreen = async () => {
    try {
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "GET",
        `/screens/${this.getId()}/preview`
      );
      return data;
    } catch (err) {
      throw throwError(err, Error_Name.PREVIEW_SCR_ERR);
    }
  };

  public duplicate = async () => {
    const duplicatedScreenName = this.generateDuplicateScreenName();
    const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
    const payload = {
      screenName: duplicatedScreenName,
      screenCloneId: this.getId(),
    };
    try {
      const isScreenExist = currentApp
        .getScreenList()
        .isItemExist(duplicatedScreenName);

      if (isScreenExist) {
        throw new Error(
          ERROR_MESSAGES.SCREEN_ALREADY_TAKEN.replace(
            "${name}",
            duplicatedScreenName
          )
        );
      }
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "POST",
        `/apps/${currentApp.getId()}/screen`,
        payload
      );
      const screenSrc = data.data.screen;
      if (!screenSrc) {
        throw new Error("Screen data source should not be empty");
      }
      const result = new ASScreen(duplicatedScreenName);
      await result.clone(screenSrc);
      currentApp.getScreenList().addItem(result);
      result.setDependencyGraph(
        AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph()
      );
      result.getDependencyGraph().addDependencyNode(
        new ASDependencyNode({
          id: result.getId(),
          type: "SCREEN",
        })
      );
      return result;
    } catch (e) {
      throw await throwError(e, Error_Name.DUPLICATE_SCR_ERR);
    }
  };

  public async clone(screenDetail: any) {
    this.setId(screenDetail?.id);
    this.setNavigationType(screenDetail?.navigationType);
    this.setFirstScreen(screenDetail?.firstScreen);
    if (screenDetail?.groupName) {
      this.setGroupName(screenDetail?.groupName);
    }

    if (screenDetail?.events) {
      for (const event of screenDetail?.events) {
        ASUtils.createMissingInstances(
          event?.eventHandlerType,
          event?.eventHandler
        );
        const eventInstance = this.setEvent(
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
      await ASScreenLibrary.initializeWidgetTree(screenWidgets, this, true);
    }
  }

  public setTestSuite(value: ASTestSuite) {
    this.testSuite = value;
  }

  public setWidgetList(value: ASWidgetList) {
    this.widgetList = value;
  }

  public setComponents(value: ASScreenComponentList) {
    this.components = value;
  }
  private generateDuplicateScreenName() {
    return `${this.getName()}_copy`;
  }

  public clearCache = async () => {
    try {
      const client = await AppStudioSDK.getApiClient();
      await client.callApi(
        "POST",
        `/app-cache/clear-value?key=/screens/${this.getId()}`
      );
    } catch (e) {
      throw await throwError(e, Error_Name.CLEAR_CACHE);
    }
  };

  public setAppHeader = async (template: string) => {
    try {
      const appHeader = AppStudioSDK.getAppManager()
        .getCurrentApp()
        .getAppHeaderManager()
        .clone(template);

      const payload = appHeader.getPayload();

      try {
        const client = await AppStudioSDK.getApiClient();
        await client.callApi("POST", `app-bars`, {
          screenId: this.id,
          ...payload,
        });
      } catch (e) {
        throwError(e, Error_Name.APP_HEADER_CREATE_ERR);
      }

      this.appHeader = appHeader;
    } catch (err) {
      throwError(err, Error_Name.SET_APP_HEADER_ERROR);
    }
  };

  public getAppHeader = () => {
    return this.appHeader;
  };

  public removeAppHeader = async () => {
    try {
      const client = await AppStudioSDK.getApiClient();
      await client.callApi("DELETE", `app-bars/${this.appHeader?.getId()}`);
    } catch (err) {
      throwError(err, Error_Name.REMOVE_APP_HEADER_ERR);
    }
    this.appHeader = null;
  };

  public assignAppHeader = (header: ASAppHeader) => {
    this.appHeader = header;
  };

  public getTestSuite = () => {
    return this.testSuite;
  };

  public generateTestCaseDefinition = () => {
    this.testSuite = new ASTestSuite();
    this.testSuite.setScreenId(this.getId());
    this.testSuite.setDescription(`E2E tests for ${this.getName()}`);
    const generator = new ASScreenTestCaseGenerator(this);
    generator.generateTestCaseDefinition();
  };

  public getTestData = () => {
    const result: TestData[] = [];
    const testCases = this.testSuite.getTestCases();
    testCases.forEach((testCase) => {
      const allTestData = Array.from(testCase.getTestData()).map(
        (testData) => testData
      );
      result.push({
        screenId: this.getId(),
        screenName: this.getScreenName(),
        testCaseId: testCase.getId(),
        testData: allTestData,
      });
    });
    return result;
  };

  public asyncGenerateTestCaseDefinition = () => {};
  public uploadTabIcon = async (icon: File) => {
    try {
      const formData = new FormData();
      formData.set("file", icon);

      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "PUT",
        `/screens/${this.getId()}/tab-icon`,
        formData
      );

      const file = data.data.tabIcon;

      this.tabIcon = file;
    } catch (err) {
      throwError(err, Error_Name.APP_ICON_SET_ERR);
    }
  };

  public getWidget = (widgetName: string) => {
    return this.getWidgetList().getItemByName(widgetName);
  };

  public getScreenParam = (screenParamName: string) => {
    return this.screenParams.getItemByName(screenParamName);
  };
}
