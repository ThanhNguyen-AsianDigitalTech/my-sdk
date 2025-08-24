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
exports.ASUserJourneyLibrary = void 0;
const ASUserJourney_1 = require("./ASUserJourney");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const ASLibrary_1 = require("./ASLibrary");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const _1 = require(".");
class ASUserJourneyLibrary extends ASLibrary_1.ASLibrary {
    constructor() {
        super(...arguments);
        this.pageNumber = 0;
        this.getPageSize = () => {
            return this.pageSize;
        };
        this.getTotalRecords = () => {
            return this.totalRecords;
        };
        this.getPageNumber = () => {
            return this.pageNumber;
        };
    }
    addUserJourney(userJourneyName, screenListId, isPublic = true) {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const currentAsApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
                const firstScreen = currentAsApp
                    .getScreenList()
                    .getItemById(screenListId[0]);
                const appId = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getId();
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("POST", `/apps/${appId}/user-journey/create`, {
                    userjourneyName: userJourneyName,
                    screenIds: screenListId,
                    entryPoint: { name: firstScreen === null || firstScreen === void 0 ? void 0 : firstScreen.getName(), type: "SCREEN" },
                    // public: isPublic
                });
                const responseData = (_b = (_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a.newUserJourney) === null || _b === void 0 ? void 0 : _b.data;
                const userJourneyInstance = new ASUserJourney_1.ASUserJourney();
                userJourneyInstance.setName(userJourneyName);
                userJourneyInstance.setId(responseData === null || responseData === void 0 ? void 0 : responseData.id);
                userJourneyInstance.setDescription(responseData === null || responseData === void 0 ? void 0 : responseData.description);
                userJourneyInstance.setLastSavedTime(responseData === null || responseData === void 0 ? void 0 : responseData.createdAt);
                userJourneyInstance.setLastUpdatedTime(responseData === null || responseData === void 0 ? void 0 : responseData.updatedAt);
                this.addItem(userJourneyInstance);
                yield currentAsApp.getAppUserJourneys();
                // return userJourneyInstance;
            }
            catch (error) {
                throw (0, ErrorHandler_1.throwError)(error, ErrorConstants_1.Error_Name.ADD_UJ_ERR);
            }
        });
    }
    fetchNextUserJourney(paginationOptions) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const fetchPage = (page) => __awaiter(this, void 0, void 0, function* () {
                    const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                    const { data } = yield client.callApi("GET", "/user-journey", undefined, Object.assign({ pageSize: paginationOptions.pageSize, pageNumber: page, sort: _1.ASUtils.generateSortString(paginationOptions) }, (paginationOptions.search || {})));
                    const userJourneys = data === null || data === void 0 ? void 0 : data.data;
                    // initialize user journeys
                    userJourneys.forEach((journey) => {
                        const userJourneyInstance = new ASUserJourney_1.ASUserJourney();
                        userJourneyInstance.setId(journey === null || journey === void 0 ? void 0 : journey.id);
                        userJourneyInstance.setName(journey === null || journey === void 0 ? void 0 : journey.name);
                        userJourneyInstance.setDescription(journey === null || journey === void 0 ? void 0 : journey.description);
                        userJourneyInstance.setLastSavedTime(journey === null || journey === void 0 ? void 0 : journey.createdAt);
                        userJourneyInstance.setLastUpdatedTime(journey === null || journey === void 0 ? void 0 : journey.updatedAt);
                        userJourneyInstance.setImageUrl(journey === null || journey === void 0 ? void 0 : journey.image);
                        this.addItem(userJourneyInstance);
                    });
                    // Update pagination info
                    const pagingInfo = data === null || data === void 0 ? void 0 : data.paging;
                    this.pageSize = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.pageSize;
                    this.pageNumber = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.pageNumber;
                    this.totalRecords = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.totalRecords;
                });
                this.clear();
                if (paginationOptions.loadAll) {
                    let page = paginationOptions.pageNumber;
                    let moreData = true;
                    while (moreData) {
                        yield fetchPage(page);
                        // Check if there is more data
                        moreData = _1.ASUtils.hasMoreData(paginationOptions.pageSize, this.pageNumber, this.totalRecords);
                        // Move to the next page
                        page++;
                    }
                }
                else {
                    yield fetchPage(paginationOptions.pageNumber);
                }
            }
            catch (err) {
                throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.FETCH_PUBLIC_USER_JOURNEY_ERR);
            }
        });
    }
    addNode(userJourney, node) { }
    removeNode(userJourney, nodeName) { }
    deleteItemById(id) {
        const _super = Object.create(null, {
            deleteItemById: { get: () => super.deleteItemById }
        });
        return __awaiter(this, void 0, void 0, function* () {
            try {
                _super.deleteItemById.call(this, id);
                this.delete(id);
            }
            catch (e) {
                throw yield (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.DELETE_USR_JOURNEY_ERR);
            }
        });
    }
    deleteItemByName(name) {
        const _super = Object.create(null, {
            deleteItemByName: { get: () => super.deleteItemByName }
        });
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const item = this.getItemByName(name);
                _super.deleteItemByName.call(this, name);
                if (item) {
                    this.delete(item === null || item === void 0 ? void 0 : item.getId());
                }
            }
            catch (e) {
                throw yield (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.DELETE_USR_JOURNEY_ERR);
            }
        });
    }
    delete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                yield client.callApi("DELETE", `/user-journey/${id}`);
            }
            catch (e) {
                throw yield (0, ErrorHandler_1.throwError)(e, ErrorConstants_1.Error_Name.DELETE_USR_JOURNEY_ERR);
            }
        });
    }
}
exports.ASUserJourneyLibrary = ASUserJourneyLibrary;
