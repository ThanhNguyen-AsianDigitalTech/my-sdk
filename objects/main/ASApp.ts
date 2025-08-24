import { ASScreen } from "../ASScreen";
import { ASAppConfig } from "../ASAppConfig";
import { ASScreenList } from "../ASScreenList";
import { ASSplashScreen } from "../ASSplashScreen";
import { ASObject } from "../ASObject";
import { ASWorkflowLibrary } from "../workflow-objects/ASWorkflowLibrary";
import { ASBranchList } from "../ASBranchList";
import { ASEnvironmentList } from "../ASEnvironmentList";
import { ASAppWorkflowList } from "../ASAppWorkflowList";
import { ASNotificationList } from "../ASNotificationList";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { ASBranch } from "../ASBranch";
import { throwError } from "../error-handler/ErrorHandler";
import { ERROR_MESSAGES, Error_Name } from "../error-handler/ErrorConstants";
import { ASTheme } from "../ASTheme";
import { ASThemeTypography } from "../ASThemeTypography";
import { ASAppImage } from "../ASAppImage";
import { ASHistoryManager } from "./ASHistoryManager";
import { compare } from "fast-json-patch";
import { ASThemeManager } from "./ASThemeManager";
import { ASWorkflow } from "../workflow-objects/ASWorkflow";
import { ASAppWorkflow } from "../ASAppWorkflow";
import { ASNotification } from "../ASNotification";
import { ASEvent } from "../ASEvent";
import { ASAppManager } from "./ASAppManager";
import { ASUserJourneyList } from "../ASUserJourneyList";
import { AxiosResponse } from "axios";
import { ASUserJourneyNode } from "../ASUserJourneyNode";
import { ASExpression } from "../ASExpression";
import {
  ASClientEnvironmentEnum,
  ASLoadOnlyEnums,
  ASStateTypes,
} from "./enums";
import { ASVariableList } from "../ASVariableList";
import { ASUtils } from "./ASUtils";
import ASThemeLibrary from "./ASThemeLibrary";
import { ASDataTypes, ASLoadOnlyTypes, TestData } from "./types";
import { DEFAULT_THEME } from "../assets/constants";
import { v4 as uuidV4 } from "uuid";
import { ASAppHeaderManager } from "./ASAppHeaderManager";
import { ASAppHeader } from "../app-header/ASAppHeader";
import { ASProperty } from "../ASProperty";
import { ASAppHeaderAction } from "../app-header/ASAppHeaderAction";
import { ASUserJourneyManager } from "./ASUserJourneyManager";
import { ASTestSuite } from "../test-suite/ASTestSuite";
import { ASBottomTabNavigatorList } from "../ASBottomTabNavigatorList";
import { ASBottomTabNavigator } from "../ASBottomTabNavigator";
import { ASVariable } from "../ASVariable";
import {
  ASDependencyGraph,
  ASDependencyNode,
} from "../dependency-graph/ASDependencyGraph";

export class ASApp extends ASObject {
  private screens: ASScreenList = new ASScreenList();
  private appConfig: ASAppConfig;
  private splashScreen: ASSplashScreen;
  private branchList: ASBranchList = new ASBranchList();
  private environmentList: ASEnvironmentList = new ASEnvironmentList();
  private workflows: ASWorkflowLibrary = new ASWorkflowLibrary();
  private workflowMappings: ASAppWorkflowList = new ASAppWorkflowList();
  private notifications: ASNotificationList = new ASNotificationList();
  private fileId: string;
  private githubRepoId: string;
  private githubRepoName: string;
  private isTemplateApp: boolean = false;
  private template: string;
  private appImages: ASAppImage[] = [];
  private thumbnail: string;
  private userJourney: ASUserJourneyList;
  private variableList: ASVariableList = new ASVariableList();
  private appInitializers = {
    [ASLoadOnlyEnums.APP_CONFIG]: (appConfigJSON: any) =>
      this.initializeAppConfig(appConfigJSON),
    [ASLoadOnlyEnums.APP_IMAGES]: (appImages: any) =>
      this.initializeAppImages(appImages),
    [ASLoadOnlyEnums.ENVIRONMENTS]: (environments: any) =>
      this.initializeEnvironmentList(environments),
    [ASLoadOnlyEnums.NOTIFICATIONS]: (notifications: any) =>
      this.initializeNotificationList(notifications),
    [ASLoadOnlyEnums.SPLASH_SCREEN]: (splashScreen: any) =>
      this.initializeSplashScreen(splashScreen),
    [ASLoadOnlyEnums.VARIABLES]: (variables: any) =>
      this.initializeVariableList(variables),
    [ASLoadOnlyEnums.BOTTOM_TAB_NAVIGATORS]: (bottomTabNavigators: any) =>
      this.initializeBottomTabNavigators(bottomTabNavigators),
    [ASLoadOnlyEnums.BRANCHES]: () => {},
  };
  private appHeaderManager: ASAppHeaderManager = new ASAppHeaderManager();
  private bottomTabNavigatorList: ASBottomTabNavigatorList =
    new ASBottomTabNavigatorList();
  constructor(name?: string) {
    super();

    if (name) {
      this.name = name;
    }

    //set the memory reference to AppStudioSDK to access ASApp from anywhere from SDK
    //setting current app memory reference AppStudioSDK
    const asAppManager = new ASAppManager();
    asAppManager.setCurrentApp(this);
    AppStudioSDK.setAppManager(asAppManager);
    this.setDependencyGraph(new ASDependencyGraph());
  }
  public async loadApp(applicationId: string, loadOnly?: ASLoadOnlyTypes[]) {
    try {
      AppStudioSDK.setAppState(ASStateTypes.INITIALIZED);
      const client = await AppStudioSDK.getApiClient();
      const queryParams =
        loadOnly && loadOnly.length > 0
          ? { fields: loadOnly.join(",") }
          : undefined;
      const data = await client.callApi(
        "GET",
        `/apps/${applicationId}`,
        undefined,
        queryParams
      );

      const {
        id,
        description,
        lastSavedTime,
        lastUpdatedTime,
        name,
        version,
        applicationConfiguration,
        splashScreen,
        environments,
        notifications,
        appImages,
        thumbnail,
        variables,
        isTemplateApp,
        githubRepoId,
        githubRepoName,
        appBars,
        includeAppHeader,
        bottomTabNavigators,
      } = this.readAppConfig(data?.data?.data);

      const baseDetailsJSON = {
        id,
        name,
        description,
        lastSavedTime,
        lastUpdatedTime,
        version,
        thumbnail,
        isTemplateApp,
        githubRepoId,
        githubRepoName,
      };

      if (!loadOnly || loadOnly.length === 0) {
        this.initializeBaseDetails(baseDetailsJSON);
        this.initializeAppImages(appImages);
        this.initializeAppConfig(applicationConfiguration);
        this.initializeEnvironmentList(environments);
        this.initializeSplashScreen(splashScreen);
        this.initializeNotificationList(notifications);
        this.initializeVariableList(variables);
        this.initializeAppHeaderManager(appBars, includeAppHeader);
        const systemAppHeaders = await this.getSystemAppHeaders();

        await this.updateMissingAppHeaders(systemAppHeaders, includeAppHeader);

        this.initializeBottomTabNavigators(bottomTabNavigators);

        await this.getAppUserJourneys();
      } else {
        const loadOnlyMapping: { [key: string]: ASLoadOnlyEnums } = {
          appConfig: ASLoadOnlyEnums.APP_CONFIG,
          appImages: ASLoadOnlyEnums.APP_IMAGES,
          splashScreen: ASLoadOnlyEnums.SPLASH_SCREEN,
          environments: ASLoadOnlyEnums.ENVIRONMENTS,
          variableList: ASLoadOnlyEnums.VARIABLES,
          notifications: ASLoadOnlyEnums.NOTIFICATIONS,
          bottomTabNavigators: ASLoadOnlyEnums.BOTTOM_TAB_NAVIGATORS,
        };

        for (const key of loadOnly) {
          // Ensure base details are initialized for each call
          this.initializeBaseDetails(baseDetailsJSON);
          // Use the mapping to convert string keys to enum values
          const enumKey = loadOnlyMapping[key];

          if (!enumKey) {
            throw new Error(
              ERROR_MESSAGES.INVALID_LOAD_ONLY.replace("${key}", key)
            );
          }

          let data;
          switch (enumKey) {
            case ASLoadOnlyEnums.APP_CONFIG:
              data = applicationConfiguration;
              break;
            case ASLoadOnlyEnums.APP_IMAGES:
              data = appImages;
              break;
            case ASLoadOnlyEnums.SPLASH_SCREEN:
              data = splashScreen;
              break;
            case ASLoadOnlyEnums.ENVIRONMENTS:
              data = environments;
              break;
            case ASLoadOnlyEnums.VARIABLES:
              data = variables;
              break;
            case ASLoadOnlyEnums.NOTIFICATIONS:
              data = notifications;
              break;
            case ASLoadOnlyEnums.BOTTOM_TAB_NAVIGATORS:
              data = bottomTabNavigators;
              break;
            default:
              data = null;
          }

          if (!data) {
            throw new Error(
              ERROR_MESSAGES.DATA_UNDEFINED.replace("${key}", key)
            );
          }

          const initializer = this.appInitializers[enumKey];
          if (!initializer) {
            throw new Error(
              ERROR_MESSAGES.INITIALIZER_UNDEFINED.replace("${key}", enumKey)
            );
          }

          initializer(data);
        }
      }

      this.createSnapshots();

      AppStudioSDK.setAppState(ASStateTypes.LOADED);
    } catch (error) {
      throw throwError(error, Error_Name.APP_LD_ERR);
    }
  }

  private initializeBottomTabNavigators(data: any) {
    for (const bottomTab of data || []) {
      const bottomTabNavigator = new ASBottomTabNavigator();
      bottomTabNavigator.setId(bottomTab?.id);
      bottomTabNavigator.setName(bottomTab?.name);

      for (const tab of bottomTab?.tabs) {
        bottomTabNavigator.addTabs(tab);
      }

      for (const prop of bottomTab?.properties) {
        const property = new ASProperty();
        property.setName(prop?.name);
        property.setValue(prop?.value);
        property.setValueList(prop?.valueList);
        property.setIsStyleProp(prop?.isStyleProp);
        property.setType(prop?.type);
        property.setStyleProp(prop?.stylePropName || prop?.styleProp);
        bottomTabNavigator.getAllProperties().addItem(property);
      }

      this.bottomTabNavigatorList.addItem(bottomTabNavigator);
    }
  }

  private async updateMissingAppHeaders(
    systemData: any,
    includeAppHeader: boolean
  ) {
    const appHeaders: any[] = [];
    let isAppHeadersUpdated = false;

    const existingTemplates = new Set(
      Array.from(this.appHeaderManager).map((item) => item.getTemplate())
    );

    systemData.forEach((item: any) => {
      if (!existingTemplates.has(item.template)) {
        const newItem = { ...item, id: uuidV4() };
        appHeaders.push(newItem);
        isAppHeadersUpdated = true;
      }
    });

    try {
      for (const appHeader of appHeaders) {
        const client = await AppStudioSDK.getApiClient();
        await client.callApi("POST", `/app-bars`, {
          appId: this.id,
          ...appHeader,
        });
      }
      this.initializeAppHeaderManager(appHeaders, includeAppHeader);
    } catch (err) {
      throwError(err, Error_Name.UPDATE_APP_HEADERS_FILED);
    }

    return isAppHeadersUpdated;
  }

  private async getSystemAppHeaders() {
    try {
      const client = await AppStudioSDK.getApiClient();
      const data = await client.callApi("GET", `/app-bars`);
      return data?.data?.data;
    } catch (err) {
      throw throwError(err, Error_Name.APP_LD_ERR);
    }
  }

  private initializeAppHeaderManager(
    headerData: any,
    includeAppHeader: boolean
  ) {
    for (const header of headerData) {
      if (!header.template) {
        return;
      }
      const appHeaderInstance = new ASAppHeader();
      appHeaderInstance.setId(header.id);
      appHeaderInstance.setIsEnabled(false);
      appHeaderInstance.setTemplate(header?.template);
      appHeaderInstance.setIsDefault(header?.isDefault);

      //initializing app header styles
      for (const prop of header.properties) {
        const property = new ASProperty();
        property.setName(prop?.name);
        property.setValue(prop?.value);
        property.setValueList(prop?.valueList);
        property.setIsStyleProp(prop?.isStyleProp);
        property.setType(prop?.type);
        property.setStyleProp(prop?.stylePropName || prop?.styleProp);
        appHeaderInstance.getProperties().addItem(property);
      }
      //initializing back button info
      const backButton = header.backButton;
      appHeaderInstance.getBackButton().setIsEnabled(backButton?.isEnabled);
      appHeaderInstance.getBackButton().setIcon(backButton?.icon);
      appHeaderInstance.getBackButton().setSize(backButton?.size);
      appHeaderInstance.getBackButton().setColor(backButton?.color);
      appHeaderInstance
        .getBackButton()
        .setIsLargerBackButton(backButton?.isLargerBackButton);

      //initializing app header info
      const headerTitle = header.headerTitle;
      appHeaderInstance.setHeaderTitle(
        headerTitle?.title || "",
        headerTitle?.alignment
      );

      for (const prop of headerTitle?.properties) {
        const property = new ASProperty();
        property.setName(prop?.name);
        property.setValue(prop?.value);
        property.setValueList(prop?.valueList);
        property.setIsStyleProp(prop?.isStyleProp);
        property.setType(prop?.type);
        property.setStyleProp(prop?.stylePropName || prop?.styleProp);

        appHeaderInstance.getHeaderTitle().getProperties().addItem(property);
      }

      //initializing actions
      const actionItems = header.actions || [];
      for (const action of actionItems) {
        const actionInstance = new ASAppHeaderAction();
        actionInstance.setId(action?.id);
        actionInstance.setAlignment(action?.alignment);
        actionInstance.setColor(action?.color);
        actionInstance.setIcon(action?.icon);
        actionInstance.setSize(action?.size);
        actionInstance.setParentRef(appHeaderInstance);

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

      this.getAppHeaderManager().addItem(appHeaderInstance);
    }

    this.getAppHeaderManager().setIncludeAppHeader(includeAppHeader);
  }

  private initializeBaseDetails(baseDetailsJSON: any) {
    const { isTemplateApp, githubRepoId, githubRepoName } = baseDetailsJSON;
    const properties = {
      id: this.setId,
      name: this.setName,
      description: this.setDescription,
      lastSavedTime: this.setLastSavedTime,
      lastUpdatedTime: this.setLastUpdatedTime,
      version: this.setVersion,
      thumbnail: this.setThumbnail,
    };

    for (const [key, setter] of Object.entries(properties)) {
      if (baseDetailsJSON[key]) {
        setter.call(this, baseDetailsJSON[key]);
      }
    }

    if (isTemplateApp) {
      this.setIsTemplateApp(isTemplateApp);
    }

    if (githubRepoId) {
      this.setGithubRepoId(githubRepoId);
    }

    if (githubRepoName) {
      this.setGithubRepoName(githubRepoName);
    }
  }

  private initializeAppImages(appImagesJSON: any) {
    if (appImagesJSON) {
      // Sort with order field
      appImagesJSON.sort((a: any, b: any) => a?.sortOrder - b?.sortOrder);
      for (const appImage of appImagesJSON) {
        const { imageUrl, sortOrder } = appImage;
        this.addImage(imageUrl, sortOrder);
      }
    }
  }

  private initializeAppConfig(appConfigJSON: any) {
    const {
      projectName,
      appName,
      appId,
      appIcon,
      fonts,
      appTheme,
      isWithUnitTest,
      appStudioVersion,
      language,
      id,
    } = appConfigJSON;

    const appConfiguration = new ASAppConfig();
    appConfiguration.setProjectName(projectName);
    appConfiguration.setAppName(appName);
    appConfiguration.setAppId(appId);
    appConfiguration.setAppIcon(appIcon);
    appConfiguration.setFonts(fonts);
    appConfiguration.setEnableUnitTest(isWithUnitTest);
    appConfiguration.setAppStudioVersion(appStudioVersion);
    appConfiguration.setId(id);

    language?.forEach((lan: string) => appConfiguration.addLanguage(lan));
    this.setApplicationConfig(appConfiguration);

    this.getName() || this.setName(appName);

    this.initializeAppTheme(appTheme);
  }

  private initializeAppTheme(appThemeJSON: any) {
    if (appThemeJSON) {
      const colorArr = appThemeJSON?.colors;
      const typographyObj = appThemeJSON?.typography;

      if (colorArr && typographyObj) {
        const theme = new ASTheme();
        theme.setName(appThemeJSON?.name);
        for (const color of colorArr) {
          const themeColorInstance = theme.addColor(
            color?.term,
            color?.lightThemeColor,
            color?.darkThemeColor
          );
          themeColorInstance.setIsSystemColor(color?.isSystemColor);
        }

        const typographyInstance = new ASThemeTypography();
        typographyInstance.setPrimaryFont(typographyObj?.primaryFont);
        typographyInstance.setSecondaryFont(typographyObj?.secondaryFont);

        for (const textStyle of typographyObj.textStyles) {
          typographyInstance.addTextStyle(
            textStyle?.name,
            textStyle?.description || "",
            textStyle?.fontSize,
            textStyle?.letterSpacing,
            textStyle?.italic,
            textStyle?.underline,
            textStyle?.fontWeight,
            textStyle?.color,
            textStyle?.fontFamily
          );
        }
        theme.setTypography(typographyInstance);

        if (this.getApplicationConfig()) {
          this.getApplicationConfig().setTheme(theme);
        } else {
          const appConfig = new ASAppConfig();
          appConfig.setTheme(theme);
          this.setApplicationConfig(appConfig);
        }

        // Create a new instance of ASThemeManager
        const asThemeManager = new ASThemeManager();
        // Set the theme using the provided theme object 'theme'
        asThemeManager.setTheme(theme);
        // Set the theme manager instance in the AppStudioSDK
        AppStudioSDK.setThemeManager(asThemeManager);
      }
    }
  }

  private initializeEnvironmentList(environmentListJSON: any) {
    for (const env of environmentListJSON) {
      const { id, environmentType, attribute, value } = env;
      const environmentInstance = this.environmentList.addEnvironment(
        environmentType,
        attribute,
        value
      );
      environmentInstance.setId(id);
    }
  }

  private initializeSplashScreen(splashScreenJSON: any) {
    if (splashScreenJSON) {
      const {
        id,
        timeout,
        backgroundColor,
        appIconWidth,
        appIconHeight,
        appNameTextSize,
        appNameTextColor,
        appName,
        eventOnAppLoad,
      } = splashScreenJSON;
      const asSplashScreen = new ASSplashScreen();
      asSplashScreen.setId(id);
      asSplashScreen.setTimeOut(timeout);
      asSplashScreen.setBackgroundColor(backgroundColor);
      asSplashScreen.setAppIconWidth(appIconWidth);
      asSplashScreen.setAppIconHeight(appIconHeight);
      asSplashScreen.setAppNameTextSize(appNameTextSize);
      asSplashScreen.setAppNameTextColor(appNameTextColor);
      asSplashScreen.setAppName(appName);
      ASUtils.createMissingInstances(
        eventOnAppLoad?.eventHandlerType,
        eventOnAppLoad?.eventHandler
      );
      asSplashScreen.setEventOnAppLoad(
        eventOnAppLoad?.eventHandlerType,
        eventOnAppLoad?.eventHandler
      );

      this.splashScreen = asSplashScreen;
    }
  }

  private initializeNotificationList(notificationListJSON: any) {
    if (notificationListJSON) {
      for (const notification of notificationListJSON) {
        const { name, type, message, events, widget } = notification;

        const isItemExist = this.getNotificationList().isItemExist(name);

        const notificationInstance = isItemExist
          ? this.getNotificationList().getItemByName(name)!
          : new ASNotification(name, type, message);
        notificationInstance.setWidget(widget);
        if (isItemExist) {
          notificationInstance.setType(type);
          notificationInstance.setMessage(message);
        }

        if (events) {
          for (const eventObj of events) {
            const {
              event,
              eventHandlerType,
              eventHandler,
              errorMessage,
              dataMapping,
            } = eventObj;

            ASUtils.createMissingInstances(eventHandlerType, eventHandler);
            const eventInstance = notificationInstance.setEvent(
              event,
              eventHandlerType,
              eventHandler
            );
            this.createDataMappingAndErrorInEventInstance(
              eventInstance,
              dataMapping,
              errorMessage
            );
          }
        }

        notificationInstance.setState(ASStateTypes.LOADED);
        if (!isItemExist) {
          this.getNotificationList().addItem(notificationInstance);
        }
      }
    }
  }

  public addVariable = async (
    name: string,
    dataType: ASDataTypes,
    description?: string
  ) => {
    try {
      const isExist = this.getVariableList().isItemExist(name);
      if (isExist) {
        throw new Error(ERROR_MESSAGES.VAR_EXIST.replace("${variable}", name));
      } else {
        const variable = new ASVariable(name, dataType, description);
        const client = await AppStudioSDK.getApiClient();
        const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
        const payload = variable.getPayload();
        const { data } = await client.callApi(
          "POST",
          `/apps/${currentApp.getId()}/variables`,
          payload
        );
        variable.setId(data?.data?.id);
        this.getVariableList().addItem(variable);
        variable.setDependencyGraph(this.getDependencyGraph());
        variable.getDependencyGraph().addDependencyNode(
          new ASDependencyNode({
            id: variable.getId(),
            type: "VARIABLE",
          })
        );
        return variable;
      }
    } catch (err) {
      throw throwError(err, Error_Name.ADD_VAR_ERR);
    }
  };

  private initializeVariableList(variableListJSON: any) {
    if (variableListJSON) {
      for (const variable of variableListJSON) {
        const variableInstance = new ASVariable(
          variable.name,
          variable.dataType,
          variable.description
        );
        variableInstance.setId(variable?.id);
        variableInstance.setDefaultValue(variable?.defaultValue);
        variableInstance.setLastUpdatedTime(variable?.lastUpdatedTime);
        variableInstance.setLastSavedTime(variable?.createdAt);
        this.getVariableList().addItem(variableInstance);
        variableInstance.setDependencyGraph(this.getDependencyGraph());
        variableInstance.getDependencyGraph().addDependencyNode(
          new ASDependencyNode({
            id: variableInstance.getId(),
            type: "VARIABLE",
          })
        );
      }
    }
  }

  private async initializeWorkflowMapping(workflowMappings: any[]) {
    //initialize workflow mapping list
    if (workflowMappings) {
      for (const workflowMap of workflowMappings) {
        const { appWorkflowId, name, events, workflowId } = workflowMap;

        const isAppWorkflowExist =
          this.getWorkflowMappingList().isItemExist(workflowId);

        const workflow = new ASWorkflow();
        await workflow.fetchWorkflow(workflowId);

        //create ASAppWorkflow instance
        const appWorkflowInstance = isAppWorkflowExist
          ? this.getWorkflowMappingList().getItemById(workflowId)!
          : new ASAppWorkflow();
        appWorkflowInstance.setState(ASStateTypes.INITIALIZED);
        appWorkflowInstance.setId(appWorkflowId || "");
        appWorkflowInstance.setName(name);
        appWorkflowInstance.setWorkflow(workflow);
        appWorkflowInstance.setDependencyGraph(this.getDependencyGraph());
        appWorkflowInstance.getDependencyGraph().addDependencyNode(
          new ASDependencyNode({
            id: appWorkflowInstance.getId(),
            type: "WORKFLOW",
          })
        );
        //initialize events in ASAppWorkflow
        if (events) {
          for (const eventObj of events) {
            const {
              event,
              eventHandlerType,
              eventHandler,
              errorMessage,
              dataMapping,
              id,
            } = eventObj;
            ASUtils.createMissingInstances(eventHandlerType, eventHandler);

            const eventInstance = appWorkflowInstance.setEvent(
              event,
              eventHandlerType,
              eventHandler,
              id
            );
            this.createDataMappingAndErrorInEventInstance(
              eventInstance,
              dataMapping,
              errorMessage
            );
          }
        }

        appWorkflowInstance.setState(ASStateTypes.LOADED);
        if (!isAppWorkflowExist) {
          this.getWorkflowMappingList().addItem(appWorkflowInstance);
        }
      }
    }
  }

  private createDataMappingAndErrorInEventInstance = (
    eventInstance: ASEvent,
    dataMapping: any,
    errorMessage: any
  ) => {
    if (dataMapping) {
      for (const key in dataMapping) {
        if (dataMapping.hasOwnProperty(key)) {
          const valueObject = dataMapping[key];
          eventInstance.setDataMapping(key, valueObject?.value);
        }
      }
    }
    if (errorMessage) {
      for (const key in errorMessage) {
        if (errorMessage.hasOwnProperty(key)) {
          eventInstance.setErrorMessage(key, errorMessage[key]);
        }
      }
    }
  };

  private createSnapshots() {
    const currentHistoryManger = AppStudioSDK.getHistoryManager();
    const historyManager = currentHistoryManger
      ? currentHistoryManger
      : new ASHistoryManager();
    const envList = Array.from(this.getEnvironmentList());
    const bottomTabNavigators = Array.from(this.getBottomTabNavigators()).map(
      (bottomTab) => ({
        id: bottomTab.getId(),
        name: bottomTab.getName(),
        tabs: Array.from(bottomTab.getTabs()),
        properties: Array.from(bottomTab.getAllProperties()),
      })
    );
    historyManager.addSnapshot("ASEnvironmentList", envList);
    historyManager.addSnapshot("ASAppConfig", this.getApplicationConfig());
    historyManager.addSnapshot(
      "includeAppHeader",
      this.getAppHeaderManager().getIncludeAppHeader()
    );
    if (this.getSplashScreen()) {
      historyManager.addSnapshot("ASSplashScreen", this.getSplashScreen());
    }
    if (this.getDescription()) {
      historyManager.addSnapshot("description", this.getDescription());
    }
    if (this.getVersion()) {
      historyManager.addSnapshot("version", this.getVersion());
    }

    if (!currentHistoryManger) {
      AppStudioSDK.setHistoryManager(historyManager);
    }
    historyManager.addSnapshot("bottomTabNavigators", bottomTabNavigators);
  }

  public readAppConfig(appDef: any) {
    // Get properties from appDef
    const id = appDef?.id;
    const version = appDef?.version;
    const createdAt = appDef?.createdAt;
    const lastUpdatedTime = appDef?.lastUpdatedTime;
    const lastSavedTime = appDef?.lastSavedTime;
    const name = appDef?.name;
    const description = appDef?.description;
    const applicationConfiguration = appDef?.appConfig;
    const environments = appDef?.environments;
    const splashScreen = appDef?.splashScreen;
    const workflowMappings = appDef?.workflowMappings;
    const notifications = appDef?.notifications;
    const appImages = appDef?.appImages as any[];
    const thumbnail = appDef?.thumbnail;
    const variables = appDef?.variableList;
    const isTemplateApp = appDef?.isTemplateApp;
    const githubRepoId = appDef?.githubRepoId;
    const githubRepoName = appDef?.githubRepoName;
    const appBars = appDef?.appbars;
    const includeAppHeader = appDef?.includeAppHeader;
    const bottomTabNavigators = appDef?.bottomTabNavigators;
    return {
      id,
      version,
      createdAt,
      lastUpdatedTime,
      lastSavedTime,
      name,
      description,
      applicationConfiguration,
      environments,
      splashScreen,
      workflowMappings,
      notifications,
      appImages,
      thumbnail,
      variables,
      isTemplateApp,
      githubRepoId,
      githubRepoName,
      appBars,
      includeAppHeader,
      bottomTabNavigators,
    };
  }

  public getProjectDirectories(filePath: string) {
    try {
      const fullPath = filePath;
      const lastIndex = fullPath.lastIndexOf("/");
      const rootPath = fullPath.substring(0, lastIndex);
      const projectPath = `${rootPath}/${this.appConfig.getAppName()}`;
      return { projectPath, rootPath };
    } catch (error) {
      throw error;
    }
  }

  public setIsTemplateApp(isTemplateApp: boolean) {
    this.isTemplateApp = isTemplateApp;
  }

  public getIsTemplateApp() {
    return this.isTemplateApp;
  }

  public getFileId() {
    return this.fileId;
  }

  public setFileId(fileId: string) {
    this.fileId = fileId;
  }

  public getGithubRepoId() {
    return this.githubRepoId;
  }

  public setGithubRepoId(gitHubRepoId: string) {
    return (this.githubRepoId = gitHubRepoId);
  }

  public getGithubRepoName() {
    return this.githubRepoName;
  }

  public setGithubRepoName(gitHubRepoName: string) {
    return (this.githubRepoName = gitHubRepoName);
  }

  public setTemplate(template: string) {
    this.template = template;
  }

  public getTemplate() {
    return this.template;
  }

  public getApplicationConfig() {
    return this.appConfig;
  }

  public setApplicationConfig(applicationConfig: ASAppConfig) {
    this.appConfig = applicationConfig;
  }

  public getBranchList() {
    return this.branchList;
  }

  public getEnvironmentList() {
    return this.environmentList;
  }

  public getSplashScreen = () => {
    return this.splashScreen;
  };

  public getImages(): ASAppImage[] {
    return this.appImages;
  }

  public getVariableList(): ASVariableList {
    return this.variableList;
  }

  public addImage(imageUrl: string, sortOrder: number) {
    const image = new ASAppImage();
    image.setImageUrl(imageUrl);
    image.setOrder(sortOrder);

    this.appImages.push(image);
  }

  public getThumbnail(): string {
    return this.thumbnail;
  }
  public setThumbnail(value: string) {
    this.thumbnail = value;
  }

  public createSplashScreen = (title: string) => {
    try {
      let spScreen = this.splashScreen;

      if (!title) {
        throw new Error(ERROR_MESSAGES.SPLSH_SCR_TITLE_ERR);
      }

      if (typeof spScreen === undefined || spScreen === undefined) {
        spScreen = new ASSplashScreen();
      } else {
        throw new Error(ERROR_MESSAGES.SPLSH_SCR_ALRDY_DEFIND);
      }
      spScreen.setAppName(title);
      spScreen.setAppIconHeight(120);
      spScreen.setAppIconWidth(120);
      spScreen.setAppNameTextColor("#000000");
      spScreen.setAppNameTextSize(24);
      spScreen.setBackgroundColor("#ffffff");
      spScreen.setTimeOut(2000);

      const checkFirstScr = this.getScreenList().getFirstScreen();

      if (checkFirstScr) {
        spScreen.setEventOnAppLoad("SCREEN", checkFirstScr.getName());
      }

      this.splashScreen = spScreen;

      return spScreen;
    } catch (err) {
      throw throwError(err, Error_Name.CRT_SPLSH_SCR);
    }
  };

  public getWorkflowMappingList = (): ASAppWorkflowList => {
    return this.workflowMappings;
  };

  public getNotificationList = (): ASNotificationList => {
    return this.notifications;
  };

  private calculateDiff(payload: string) {
    const snapshot = AppStudioSDK.getHistoryManager().getSnapshots();
    const previousPayload = {
      environments: snapshot["ASEnvironmentList"],
      appConfig: snapshot["ASAppConfig"],
      ...(this.splashScreen && { splashScreen: snapshot["ASSplashScreen"] }),
      description: snapshot["description"],
      version: snapshot["version"],
      includeAppHeader: snapshot["includeAppHeader"],
      bottomTabNavigators: snapshot["bottomTabNavigators"],
    };
    const currentPayloadToJson = JSON.parse(payload);
    const diff = compare(previousPayload, currentPayloadToJson);

    return diff;
  }

  public async save() {
    try {
      const payload = this.getPayload();
      const jsonDiff = this.calculateDiff(JSON.stringify(payload));
      if (jsonDiff && jsonDiff.length > 0) {
        const client = await AppStudioSDK.getApiClient();
        const { data } = await client.callApi(
          "PATCH",
          `/apps/${this.id}`,
          jsonDiff
        );
        const splashScreenData = data?.splashScreen;
        if (
          this.splashScreen &&
          !this.splashScreen.getId() &&
          splashScreenData
        ) {
          this.splashScreen.setId(splashScreenData?.id);
        }
        this.createSnapshots();
      }
    } catch (err) {
      throw throwError(err, Error_Name.APP_SAVE_ERR);
    }
  }

  public async createApp(
    appName: string,
    template: string = DEFAULT_THEME,
    themeId?: string,
    designImport?: any
  ) {
    try {
      await ASThemeLibrary.fetchThemeData();
      if (themeId) {
        const isThemeIdExist = ASThemeLibrary.isItemExist(themeId);
        if (!isThemeIdExist) {
          throw new Error(ERROR_MESSAGES.THEME_ID_NOT_EXIST);
        }
      }

      this.setName(appName);
      const payload = {
        appName: appName,
        ...(template ? { appClonedId: template } : {}),
        ...(themeId ? { themeId: themeId } : {}),
        ...(designImport ? { designImport } : {}),
      };
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi("POST", `/apps`, payload);

      if (!template) {
        this.setId(data?.data?.id);
        this.setLastSavedTime(data?.data?.createdAt);
        this.setLastUpdatedTime(data?.data?.lastUpdatedTime);

        const applicationConf = new ASAppConfig();
        applicationConf.setAppName(appName);
        applicationConf.setProjectName(data?.data?.appConfig?.projectName);
        applicationConf.setAppId(data?.data?.appConfig?.appId);
        applicationConf.setId(data?.data?.appConfig?.id);
        this.appConfig = applicationConf;

        if (themeId) {
          const themeName = ASThemeLibrary.getItemById(themeId)?.getName();
          if (themeName) {
            await this.setTheme(themeName);
          }
        }

        const systemAppHeaders = await this.getSystemAppHeaders();

        await this.updateMissingAppHeaders(systemAppHeaders, false);

        this.createSnapshots();

        //in here we are creating our default bottomTabNavigator
        await this.getBottomTabNavigators().addBottomTabNavigator(
          "default",
          "minimalist"
        );
        await this.save();
      } else {
        this.setTemplate(template);
        await this.loadApp(data?.data?.id);
      }
    } catch (e) {
      throw throwError(e, Error_Name.CRT_PRJCT_ERR);
    }
  }

  public generateScreenName() {
    const newScreenPrefix = "NewScreen";
    const screenList = Array.from(this.getScreenList());
    const matched = screenList
      .map((screen) => screen.getName())
      .filter((name) => name.startsWith(newScreenPrefix))
      .map((name) => {
        const match = name.match(new RegExp(`^${newScreenPrefix}(\\d+)$`));
        return match ? parseInt(match[1], 10) : null;
      })
      .filter((num): num is number => num !== null);

    if (matched.length === 0) {
      return `${newScreenPrefix}01`;
    }

    const maxNum = Math.max(...matched);
    return `${newScreenPrefix}${ASUtils.formatTwoDigitsNumber(maxNum + 1)}`;
  }

  public async addScreen(
    name?: string,
    title?: string,
    isLoginRequired: boolean = false,
    templateName?: string
  ): Promise<ASScreen> {
    const screenName = name ?? this.generateScreenName();
    try {
      const isScreenExist = this.getScreenList().isItemExist(screenName);

      if (isScreenExist) {
        throw new Error(
          ERROR_MESSAGES.SCREEN_ALREADY_TAKEN.replace("${name}", screenName)
        );
      } else {
        const screen = new ASScreen(screenName);
        screen.setIsLoginRequired(isLoginRequired);
        if (title) {
          await screen.addWidget("ASText", title);
        }

        templateName ? await screen.save(templateName) : await screen.save();

        if (this.getAppHeaderManager().getIncludeAppHeader()) {
          const findDefault = Array.from(this.getAppHeaderManager()).find(
            (header) => header.getIsDefault()
          );

          if (findDefault) {
            await screen.setAppHeader(findDefault.getTemplate());
          }
        }
        screen.setDependencyGraph(this.getDependencyGraph());
        this.getDependencyGraph().addDependencyNode(
          new ASDependencyNode({
            id: screen.getId(),
            type: "SCREEN",
          })
        );
        this.getScreenList().addItem(screen);
        return screen;
      }
    } catch (err) {
      throw throwError(err, Error_Name.ADD_SCR_ERR);
    }
  }

  public async addBranch(
    branchName: string,
    isFunction: boolean,
    functionName?: string,
    expressions?: ASExpression[]
  ) {
    try {
      // Check for duplicate branch name
      const existingBranch = this.getBranchList().getItemByName(branchName);
      if (existingBranch) {
        throwError(
          new Error(
            `Branch name '${branchName}' already exists. Please use a unique branch name.`
          ),
          Error_Name.ADD_BRNCH_ERR
        );
      }

      if (isFunction) {
        throwError(
          new Error(
            ` The requested function "isFunction" implementation is not available.`
          ),
          Error_Name.ADD_BRNCH_ERR
        );
      }

      const aBranch: ASBranch = new ASBranch();
      aBranch.setName(branchName);
      aBranch.setIsFunction(isFunction);

      if (isFunction) {
        aBranch.setFunctionName(functionName || "");
      }

      if (expressions && expressions?.length > 0) {
        let dataMapping = null;
        for (const exp of expressions) {
          ASUtils.createMissingInstances(
            exp.getAction().getType(),
            exp.getAction().getValue()
          );
          const actionInstance = aBranch.addExpression(
            exp.getStatement(),
            exp.getAction().getType(),
            exp.getAction().getValue()
          );
          dataMapping = exp.getAction().getDataMapping();
          for (const mapKey in dataMapping) {
            if (dataMapping.hasOwnProperty(mapKey)) {
              actionInstance.setDataMapping(
                mapKey,
                dataMapping[mapKey].toString()
              );
            }
          }
        }
      }
      const client = await AppStudioSDK.getApiClient();
      const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
      const payload = aBranch.getPayload();
      const { data } = await client.callApi(
        "POST",
        `/apps/${currentApp.getId()}/branches`,
        payload
      );
      const branchId = data?.data?.id;
      aBranch.setId(branchId);
      const branch: ASBranch = this.branchList.addItem(aBranch);

      branch.setDependencyGraph(this.getDependencyGraph());
      branch.getDependencyGraph().addDependencyNode(
        new ASDependencyNode({
          id: branch.getId(),
          type: "BRANCH",
        })
      );
      return branch;
    } catch (err) {
      throw throwError(err, Error_Name.ADD_BRNCH_ERR);
    }
  }

  public getScreenList() {
    return this.screens;
  }

  public getWorkflowList() {
    return this.workflows;
  }

  public async build() {
    try {
      const checkFirstScreen = this.getScreenList().getFirstScreen();
      if (!checkFirstScreen) {
        throw new Error(ERROR_MESSAGES.CHK_FIRST_SCREEN);
      }

      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "POST",
        `/apps/${this.getId()}/generate`
      );
      this.setFileId(data?.data?.fileId);
      return this.getFileId();
    } catch (error) {
      throw throwError(error, Error_Name.APP_BLD_ERR);
    }
  }

  public async fetchPreview(fileId?: string) {
    try {
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "GET",
        `/apps/${this.getId()}/files/${fileId ? fileId : this.getFileId()}`
      );
      return data;
    } catch (error) {
      throw throwError(error, Error_Name.APP_PRV_ERR);
    }
  }

  public async useWorkflow(name: string, workflow: string, version: string) {
    try {
      if (this.getWorkflowMappingList().isItemExist(name)) {
        throw new Error(
          ERROR_MESSAGES.DPLCTE_WRKFL_MP_NAME.replace("${name}", name)
        );
      }

      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "POST",
        `/apps/${this.id}/workflows`,
        { name, workflow, version }
      );

      const workflowId = data?.data?.workflowId;
      const id = data?.data?.appWorkflowId;
      const workflowDetails = new ASWorkflow();
      await workflowDetails.fetchWorkflow(workflowId);

      const appWorkflow = new ASAppWorkflow();
      appWorkflow.setId(id);
      appWorkflow.setName(name);
      appWorkflow.setWorkflow(workflowDetails);
      appWorkflow.setState(ASStateTypes.LOADED);

      this.getWorkflowMappingList().addItem(appWorkflow);
      appWorkflow.setDependencyGraph(this.getDependencyGraph());
      appWorkflow.getDependencyGraph().addDependencyNode(
        new ASDependencyNode({
          id: appWorkflow.getId(),
          type: "WORKFLOW",
        })
      );
      return appWorkflow;
    } catch (e) {
      throw throwError(e, Error_Name.WRKFL_ATC_ERR);
    }
  }

  public getLatestBuild = async () => {
    try {
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "GET",
        `/apps/${this.getId()}/latest-build`
      );
      return data;
    } catch (err) {
      throwError(err, Error_Name.GET_LTST_BUILD_ERR);
    }
  };

  public deepCopyWithoutInstances(obj: any): any {
    if (obj === null || typeof obj !== "object") {
      return obj; // Return the value if obj is not an object
    }

    // If it's an array, recursively copy each element
    if (Array.isArray(obj)) {
      return obj.map(this.deepCopyWithoutInstances);
    }

    // If it's an object (but not an instance of a class), recursively copy each property
    if (obj.constructor === Object) {
      const copy: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          copy[key] = this.deepCopyWithoutInstances(obj[key]);
        }
      }
      return copy;
    }

    // If it's an instance of a class, just return it without copying
    return obj;
  }

  // public downloadAppDefinition = () => {
  //   const branchArr = Array.from(this.getBranchList());
  //   const envArr = Array.from(this.getEnvironmentList());
  //   const workflowMappingArr = Array.from(this.getWorkflowMappingList());
  //   const notificationArr = Array.from(this.getNotificationList());
  //   const screenArr = Array.from(this.getScreenList());
  //   const workflowArr = Array.from(this.getWorkflowList());
  //   const appObj = {
  //     ...this,
  //     splashScreen: this.getSplashScreen()
  //       ? {
  //           ...this.getSplashScreen(),
  //           eventOnAppLoad: this.getSplashScreen().getEventOnAppLoad()
  //             ? {
  //                 ...this.getSplashScreen().getEventOnAppLoad(),
  //                 eventHandler: this.getSplashScreen()
  //                   .getEventOnAppLoad()
  //                   .getEventHandlerName(),
  //               }
  //             : undefined,
  //         }
  //       : undefined,
  //     branchList: branchArr,
  //     environmentList: envArr,
  //     workflowMappings: workflowMappingArr.map((workflowMap) => ({
  //       id: workflowMap.getId(),
  //       name: workflowMap.getName(),
  //       lastUpdatedTime: workflowMap.getLastUpdatedTime(),
  //       lastSavedTime: workflowMap.getLastSavedTime(),
  //       state: workflowMap.getState(),
  //       workflow: workflowMap.getWorkflow().getName(),
  //       events: workflowMap.getEvents().map((event) => ({
  //         event: event.getEvent(),
  //         eventHandlerType: event.getEventHandlerType(),
  //         eventHandler: event.getEventHandlerName(),
  //         dataMapping: event.getDataMapping(),
  //         errorMessage: event.getErrorMessage(),
  //       })),
  //     })),
  //     screens: screenArr.map((screen) => ({
  //       ...screen,
  //       widgetList: screen.getWidgetList().getPayload(),
  //       events: screen.getEvents().map((event) => ({
  //         event: event.getEvent(),
  //         eventHandlerType: event.getEventHandlerType(),
  //         eventHandler: event.getEventHandlerName(),
  //         dataMapping: event.getDataMapping(),
  //         errorMessage: event.getErrorMessage(),
  //       })),
  //     })),
  //     workflows: workflowArr.map((workflow) => ({
  //       ...workflow,
  //       inputs: workflow.getInputs().map((input) => ({
  //         name: input.getName(),
  //         type: input.getType(),
  //         value: input.getValue(),
  //         xSchema: input.getXSchema(),
  //       })),
  //     })),
  //     notifications: notificationArr,
  //     userJourney: [],
  //   };

  //   const jsonStr = JSON.stringify(appObj, null, "\t");

  //   const fileName = `${this.getName()}-config.json`;
  //   const clientEnvironment = ASUtils.getClientEnvironment();
  //   if (clientEnvironment === ASClientEnvironmentEnum.REACT_JS) {
  //     // Browser environment
  //     const a = document.createElement("a") as HTMLAnchorElement;
  //     a.href = URL.createObjectURL(
  //       new Blob([jsonStr], { type: "application/json" })
  //     );
  //     a.download = fileName;
  //     a.click();
  //   } else if (clientEnvironment === ASClientEnvironmentEnum.NODE_JS) {
  //     // Node.js environment
  //     // eslint-disable-next-line @typescript-eslint/no-var-requires
  //     const fs = require("fs");
  //     // eslint-disable-next-line @typescript-eslint/no-var-requires
  //     const os = require("os");
  //     // eslint-disable-next-line @typescript-eslint/no-var-requires
  //     const path = require("path");
  //     const downloadsFolder = path.join(os.homedir(), "Downloads");
  //     const filePath = path.join(downloadsFolder, fileName);
  //     fs.writeFileSync(filePath, jsonStr, { encoding: "utf8" });
  //     console.log(`File saved to ${filePath}`);
  //   } else {
  //     console.error("Unknown environment");
  //   }
  // };

  public downloadAppDefinition = () => {
    const branchArr = Array.from(this.getBranchList());
    const envArr = Array.from(this.getEnvironmentList());
    const workflowMappingArr = Array.from(this.getWorkflowMappingList());
    const notificationArr = Array.from(this.getNotificationList());
    const screenArr = Array.from(this.getScreenList());
    const workflowArr = Array.from(this.getWorkflowList());
    const appHeadersArr = Array.from(this.getAppHeaderManager());
    const bottomTabNavigatorsArr = Array.from(this.getBottomTabNavigators());

    const appObj = {
      ...this,
      appHeaderManager: appHeadersArr.map((header) => ({
        id: header.getId(),
        isEnabled: header.getIsEnabled(),
        isDefault: header.getIsDefault(),
        properties: Array.from(header.getProperties()),
        backButton: {
          isEnabled: header.getBackButton().getIsEnabled(),
          icon: header.getBackButton().getIcon(),
          color: header.getBackButton().getColor(),
          size: header.getBackButton().getSize(),
          isLargerBackButton: header.getBackButton().getIsLargerBackButton(),
        },
        template: header.getTemplate(),
        title: {
          title: header.getHeaderTitle().getTitle(),
          alignment: header.getHeaderTitle().getAlignment(),
          properties: header.getHeaderTitle().getProperties(),
        },
      })),
      bottomTabNavigatorList: bottomTabNavigatorsArr.map((navBar) => ({
        tabs: Array.from(navBar.getTabs()),
        properties: Array.from(navBar.getAllProperties()),
      })),
      splashScreen: this.getSplashScreen()
        ? {
            ...this.getSplashScreen(),
            eventOnAppLoad: this.getSplashScreen().getEventOnAppLoad()
              ? {
                  ...this.getSplashScreen().getEventOnAppLoad(),
                  eventHandler: this.getSplashScreen()
                    .getEventOnAppLoad()
                    .getEventHandlerName(),
                }
              : undefined,
          }
        : undefined,
      branchList: branchArr,
      environmentList: envArr,
      workflowMappings: workflowMappingArr.map((workflowMap) => ({
        id: workflowMap.getId(),
        name: workflowMap.getName(),
        lastUpdatedTime: workflowMap.getLastUpdatedTime(),
        lastSavedTime: workflowMap.getLastSavedTime(),
        state: workflowMap.getState(),
        workflow: workflowMap.getWorkflow().getName(),
        events: workflowMap.getEvents().map((event) => ({
          event: event.getEvent(),
          eventHandlerType: event.getEventHandlerType(),
          eventHandler: event.getEventHandlerName(),
          dataMapping: event.getDataMapping(),
          errorMessage: event.getErrorMessage(),
        })),
      })),
      screens: screenArr.map((screen) => ({
        ...screen,
        appHeader: screen.getAppHeader()?.getPayload(),
        widgetList: screen.getWidgetList().getPayload(),
        events: screen.getEvents().map((event) => ({
          event: event.getEvent(),
          eventHandlerType: event.getEventHandlerType(),
          eventHandler: event.getEventHandlerName(),
          dataMapping: event.getDataMapping(),
          errorMessage: event.getErrorMessage(),
        })),
      })),
      workflows: workflowArr.map((workflow) => ({
        ...workflow,
        inputs: workflow.getInputs().map((input) => ({
          name: input.getName(),
          type: input.getType(),
          value: input.getValue(),
          xSchema: input.getXSchema(),
        })),
      })),
      notifications: notificationArr,
      userJourney: [],
    };

    const jsonStr = JSON.stringify(appObj, null, "\t");

    const fileName = `${this.getName()}-config.json`;
    const clientEnvironment = ASUtils.getClientEnvironment();
    if (clientEnvironment === ASClientEnvironmentEnum.REACT_JS) {
      // Browser environment
      const a = document.createElement("a") as HTMLAnchorElement;
      a.href = URL.createObjectURL(
        new Blob([jsonStr], { type: "application/json" })
      );
      a.download = fileName;
      a.click();
    } else if (clientEnvironment === ASClientEnvironmentEnum.NODE_JS) {
      // Node.js environment
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const fs = require("fs");
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const os = require("os");
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const path = require("path");
      const downloadsFolder = path.join(os.homedir(), "Downloads");
      const filePath = path.join(downloadsFolder, fileName);
      fs.writeFileSync(filePath, jsonStr, { encoding: "utf8" });
      console.log(`File saved to ${filePath}`);
    } else {
      console.error("Unknown environment");
    }
  };

  public async setTheme(themeName: string) {
    try {
      await ASThemeLibrary.fetchThemeData();
      const findTheme = ASThemeLibrary.getItemByName(themeName);
      if (!findTheme) {
        throw new Error(ERROR_MESSAGES.THM_NT_FND);
      }
      const copyTheme = { ...findTheme, id: "" };
      this.getApplicationConfig().setTheme(Object.assign(copyTheme));

      // Create a new instance of ASThemeManager
      const themeManager = new ASThemeManager();
      // Set the theme using the provided theme object 'copyTheme'
      themeManager.setTheme(Object.assign(copyTheme));
      // Set the theme manager instance in the AppStudioSDK
      AppStudioSDK.setThemeManager(themeManager);
    } catch (err) {
      throw throwError(err, Error_Name.THM_SET_ERR);
    }
  }

  private getPayload = () => {
    const envList = Array.from(this.getEnvironmentList());
    const splashScreenEvent =
      this.splashScreen && this.splashScreen.getEventOnAppLoad();
    const payload = {
      environments: envList,
      appConfig: this.getApplicationConfig(),
      ...(this.splashScreen && {
        splashScreen: {
          ...this.splashScreen,
          eventOnAppLoad: {
            event: splashScreenEvent.getEvent(),
            eventHandlerType: splashScreenEvent.getEventHandlerType(),
            eventHandler: splashScreenEvent.getEventHandlerId(),
            dataMapping: splashScreenEvent.getDataMapping(false),
            errorMessage: splashScreenEvent.getErrorMessage(),
          },
        },
      }),
      description: this.description,
      version: this.version,
      includeAppHeader: this.appHeaderManager.getIncludeAppHeader(),
      bottomTabNavigators: Array.from(this.getBottomTabNavigators()).map(
        (bottomTab) => ({
          id: bottomTab.getId(),
          name: bottomTab.getName(),
          tabs: Array.from(bottomTab.getTabs()),
          properties: Array.from(bottomTab.getAllProperties()),
        })
      ),
    };

    return payload;
  };

  public async addUserJourney(
    userJourneyName: string | string[],
    invokeBy?: ASUserJourneyNode | any
  ): Promise<any> {
    const res = await ASUserJourneyManager.getInstance().addAppUserJourney(
      userJourneyName,
      invokeBy
    );
    if (res) {
      const { data } = res?.data || {};
      const { screens, branches, workflowMapping } = data || {};
      // Fetch new User Journey
      await this.getAppUserJourneys();
      // Fetch new screens
      // await this.screens.fetchScreenByIds(screens || []);
      await this.screens.fetchScreenByIds(screens);

      const workflowIds = workflowMapping.map((item: any) => {
        return { id: item.workflowId };
      });
      // Fetch new workflows
      await this.workflows.fetchWorkflowByIds(workflowIds || []);

      // Add new branches
      Array.isArray(branches) &&
        branches.forEach((_branch: ASBranch) => {
          this.branchList.addItem(_branch);
        });

      await this.initializeWorkflowMapping(workflowMapping);
    }

    // TODO: Temperaly return asApp
    return this;
  }

  public getAppUserJourneys = async (): Promise<ASUserJourneyList> => {
    this.userJourney =
      await ASUserJourneyManager.getInstance().getAppUserJourney();
    return this.userJourney;
  };

  public getUserJourneys = (): ASUserJourneyList => {
    return this.userJourney;
  };

  public getPublicUserJourneys = async (
    pageSize: string | number = "20",
    pageNumber: string | number = "1",
    sort: string = "name"
  ): Promise<AxiosResponse<any, any>> => {
    try {
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi("GET", `/user-journey`, undefined, {
        pageSize,
        pageNumber,
        sort,
      });
      return data;
    } catch (err: any) {
      if (err?.response?.data && Array.isArray(err.response.data?.errors)) {
        throw err.response.data;
      } else {
        throw throwError(err, Error_Name.FETCH_PUBLIC_USER_JOURNEY_ERR);
      }
    }
  };

  public delete = async () => {
    try {
      const client = await AppStudioSDK.getApiClient();
      await client.callApi("DELETE", `/apps/${this.getId()}`);
      this.setId("");
      this.screens = new ASScreenList();
      this.appConfig = new ASAppConfig();
      this.splashScreen = new ASSplashScreen();
      this.branchList = new ASBranchList();
      this.environmentList = new ASEnvironmentList();
      this.workflows = new ASWorkflowLibrary();
      this.workflowMappings = new ASAppWorkflowList();
      this.notifications = new ASNotificationList();
      this.fileId = "";
      this.isTemplateApp = false;
      this.template = "";
      this.appImages = [];
      this.thumbnail = "";
      this.userJourney = new ASUserJourneyList();
      this.variableList = new ASVariableList();
      AppStudioSDK.setHistoryManager(new ASHistoryManager());
      AppStudioSDK.setAppManager(new ASAppManager());
    } catch (e) {
      throwError(e, Error_Name.APP_DELETE_ERR);
    }
  };

  public pushCode = async (form: any, buildId: string) => {
    try {
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "POST",
        `/apps/${this.getId()}/builds/${buildId}/push-code`,
        form
      );
      return data;
    } catch (e) {
      throwError(e, Error_Name.CODE_PUSH_ERR);
    }
  };

  public getAppHeaderManager = () => {
    return this.appHeaderManager;
  };

  private getAppHeaderPayload() {
    const appHeader = Array.from(this.appHeaderManager).map((appHeader) => ({
      id: appHeader.getId(),
      properties: Array.from(appHeader.getProperties()),
      backButton: {
        isEnabled: appHeader.getBackButton().getIsEnabled(),
        icon: appHeader.getBackButton().getIcon(),
        color: appHeader.getBackButton().getColor(),
        size: appHeader.getBackButton().getSize(),
        isLargerBackButton: appHeader.getBackButton().getIsLargerBackButton(),
      },
      actions: Array.from(appHeader.getActions()).map((action) => ({
        icon: action.getIcon(),
        size: action.getSize(),
        color: action.getColor(),
        alignment: action.getAlignment(),
        events: Array.from(action.getEvents()).map((event) => ({
          id: event.getId(),
          event: event.getEvent(),
          eventHandlerType: event.getEventHandlerType(),
          eventHandler: event.getEventHandlerName(),
          dataMapping: event.getDataMapping(false),
          errorMessage: event.getErrorMessage(),
        })),
      })),
      template: appHeader.getTemplate(),
      headerTitle: {
        title: appHeader.getHeaderTitle().getTitle(),
        alignment: appHeader.getHeaderTitle().getAlignment(),
        properties: Array.from(appHeader.getHeaderTitle().getProperties()),
      },
      isDefault: appHeader.getIsDefault(),
    }));

    return appHeader;
  }

  public getTestCaseById(id: string) {
    const testCases = Array.from(this.getScreenList())
      .map((screen) => screen.getTestSuite())
      .map((suite) => suite.getTestCaseById(id))
      .filter((testCase) => testCase !== undefined);
    return testCases?.[0];
  }

  public getTestSuites() {
    const testSuites: ASTestSuite[] = [];
    const screens = Array.from(this.getScreenList()).map((s) => s);
    for (const screen of screens) {
      testSuites.push(screen.getTestSuite());
    }

    return testSuites;
  }

  public executeTestSuites() {
    //needs to execute all test suites under each screen. needs a endpoint to do this
  }

  public async generateTestDefinition() {
    const screens = Array.from(this.getScreenList());
    for (const screen of screens) {
      screen.generateTestCaseDefinition();
    }
    for (const screen of screens) {
      screen.getTestSuite().setUpPreconditions();
      await screen.getTestSuite().save();
    }
  }

  public getTestData(): TestData[] {
    const data: TestData[] = [];
    const screens = Array.from(this.getScreenList());
    for (const screen of screens) {
      const testData = screen.getTestData();
      data.push(...testData);
    }
    return data;
  }

  public getBottomTabNavigators() {
    return this.bottomTabNavigatorList;
  }

  public getBottomTabNavigator(name: string) {
    return this.getBottomTabNavigators().getItemByName(name);
  }

  public getScreen(name: string) {
    return this.getScreenList().getItemByName(name);
  }

  public getWorkflow(name: string) {
    return this.getWorkflowMappingList().getItemByName(name);
  }

  public getBranch(name: string) {
    return this.getBranchList().getItemByName(name);
  }

  public getVariable(name: string) {
    return this.getVariableList().getItemByName(name);
  }
}
