"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASAppList = void 0;
const ASApp_1 = require("./main/ASApp");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ASAppConfig_1 = require("./ASAppConfig");
const ASObjectList_1 = require("./ASObjectList");
const _1 = require(".");
class ASAppList extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.totalRecords = 0;
        this.getPageNumber = () => {
            return this.pageNumber;
        };
        this.getTotalRecords = () => {
            return this.totalRecords;
        };
        this.getPageSize = () => {
            return this.pageSize;
        };
        this.getApps = (paginationOptions) => __awaiter(this, void 0, void 0, function* () {
            const fetchApps = (page) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                    const { data } = yield client.callApi("GET", "/apps", undefined, Object.assign({ pageNumber: page, pageSize: paginationOptions.pageSize, sort: _1.ASUtils.generateSortString(paginationOptions) }, (paginationOptions.search || {})));
                    const appList = data === null || data === void 0 ? void 0 : data.data;
                    appList.forEach((app) => {
                        const appInstance = this.initApp(app);
                        this.addItem(appInstance);
                    });
                    const pagingInfo = data === null || data === void 0 ? void 0 : data.paging;
                    this.pageSize = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.pageSize;
                    this.pageNumber = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.pageNumber;
                    this.totalRecords = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.totalRecords;
                }
                catch (err) {
                    throw err;
                }
            });
            try {
                this.clear();
                if (paginationOptions.loadAll) {
                    let page = paginationOptions.pageNumber;
                    let moreData = true;
                    while (moreData) {
                        yield fetchApps(page);
                        // Check if there is more data
                        moreData = _1.ASUtils.hasMoreData(paginationOptions.pageSize, this.pageNumber, this.totalRecords);
                        // Move to the next page
                        page++;
                    }
                }
                else {
                    yield fetchApps(paginationOptions.pageNumber);
                }
            }
            catch (err) {
                throw err;
            }
        });
    }
    getItems() {
        return super.getItems();
    }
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
    initApp(appRes) {
        const temp = new ASApp_1.ASApp();
        const { id, description, lastSavedTime, lastUpdatedTime, name, version, applicationConfiguration, appImages, thumbnail, } = temp.readAppConfig(appRes);
        temp.setId(id);
        temp.setDescription(description);
        temp.setLastSavedTime(lastSavedTime);
        temp.setLastUpdatedTime(lastUpdatedTime);
        temp.setVersion(version);
        temp.setThumbnail(thumbnail);
        // App img init
        if (appImages) {
            // Sort with order field
            appImages.sort((a, b) => (a === null || a === void 0 ? void 0 : a.sortOrder) - (b === null || b === void 0 ? void 0 : b.sortOrder));
            for (const appImage of appImages) {
                const { imageUrl, sortOrder } = appImage;
                temp.addImage(imageUrl, sortOrder);
            }
        }
        //app config initialization
        const { projectName, appName, appId, appIcon, fonts, isWithUnitTest, appStudioVersion, } = applicationConfiguration;
        const applicationConfig = new ASAppConfig_1.ASAppConfig();
        applicationConfig.setProjectName(projectName);
        applicationConfig.setAppName(appName);
        applicationConfig.setAppId(appId);
        applicationConfig.setAppIcon(appIcon);
        applicationConfig.setFonts(fonts);
        applicationConfig.setEnableUnitTest(isWithUnitTest);
        applicationConfig.setAppStudioVersion(appStudioVersion);
        applicationConfig.setId(applicationConfiguration === null || applicationConfiguration === void 0 ? void 0 : applicationConfiguration.id);
        temp.setName(appName || name);
        temp.setApplicationConfig(applicationConfig);
        return temp;
    }
}
exports.ASAppList = ASAppList;
