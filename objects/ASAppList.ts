import { ASApp } from "./main/ASApp";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ASAppConfig } from "./ASAppConfig";
import { ASObjectList } from "./ASObjectList";
import { ASPaginationOptions } from "./main/types";
import { ASUtils } from ".";

export class ASAppList extends ASObjectList<ASApp> {
  private pageNumber: number;
  private totalRecords: number = 0;
  private pageSize: number;

  public getPageNumber = () => {
    return this.pageNumber;
  };

  public getTotalRecords = () => {
    return this.totalRecords;
  };

  public getPageSize = () => {
    return this.pageSize;
  };

  public getItems() {
    return super.getItems();
  }

  public getApps = async (paginationOptions: ASPaginationOptions) => {
    const fetchApps = async (page: number) => {
      try {
        const client = await AppStudioSDK.getApiClient();
        const { data } = await client.callApi("GET", "/apps", undefined, {
          pageNumber: page,
          pageSize: paginationOptions.pageSize,
          sort: ASUtils.generateSortString(paginationOptions),
          ...(paginationOptions.search || {}),
        });

        const appList = data?.data;
        appList.forEach((app: any) => {
          const appInstance = this.initApp(app);
          this.addItem(appInstance);
        });

        const pagingInfo = data?.paging;
        this.pageSize = pagingInfo?.pageSize;
        this.pageNumber = pagingInfo?.pageNumber;
        this.totalRecords = pagingInfo?.totalRecords;
      } catch (err) {
        throw err;
      }
    };

    try {
      this.clear();
      if (paginationOptions.loadAll) {
        let page = paginationOptions.pageNumber;
        let moreData = true;

        while (moreData) {
          await fetchApps(page);

          // Check if there is more data
          moreData = ASUtils.hasMoreData(
            paginationOptions.pageSize,
            this.pageNumber,
            this.totalRecords
          );

          // Move to the next page
          page++;
        }
      } else {
        await fetchApps(paginationOptions.pageNumber);
      }
    } catch (err) {
      throw err;
    }
  };

  // public getTemplateApps = async (name?: string, sort?: string) => {
  //   const client = await AppStudioSDK.getApiClient();
  //   const { data } = await client.callApi("GET", "/apps", undefined, {
  //     appName: name,
  //     isTemplateApp: true,
  //     sort: "-updatedAt,-createdAt",
  //   });
  //   const loadedApps = data?.data?.map((child: any) => {
  //     return this.initApp(child);
  //   });
  //   this.apps = loadedApps;
  //   return loadedApps;
  // };

  private initApp(appRes: any) {
    const temp = new ASApp();
    const {
      id,
      description,
      lastSavedTime,
      lastUpdatedTime,
      name,
      version,
      applicationConfiguration,
      appImages,
      thumbnail,
    } = temp.readAppConfig(appRes);
    temp.setId(id);
    temp.setDescription(description);
    temp.setLastSavedTime(lastSavedTime);
    temp.setLastUpdatedTime(lastUpdatedTime);
    temp.setVersion(version);
    temp.setThumbnail(thumbnail);

    // App img init
    if (appImages) {
      // Sort with order field
      appImages.sort((a, b) => a?.sortOrder - b?.sortOrder);
      for (const appImage of appImages) {
        const { imageUrl, sortOrder } = appImage;
        temp.addImage(imageUrl, sortOrder);
      }
    }

    //app config initialization
    const {
      projectName,
      appName,
      appId,
      appIcon,
      fonts,
      isWithUnitTest,
      appStudioVersion,
    } = applicationConfiguration;
    const applicationConfig = new ASAppConfig();
    applicationConfig.setProjectName(projectName);
    applicationConfig.setAppName(appName);
    applicationConfig.setAppId(appId);
    applicationConfig.setAppIcon(appIcon);
    applicationConfig.setFonts(fonts);
    applicationConfig.setEnableUnitTest(isWithUnitTest);
    applicationConfig.setAppStudioVersion(appStudioVersion);
    applicationConfig.setId(applicationConfiguration?.id);
    temp.setName(appName || name);
    temp.setApplicationConfig(applicationConfig);
    return temp;
  }
}
