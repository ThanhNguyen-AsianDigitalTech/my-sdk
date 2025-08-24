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
exports.ASUserJourneyManager = void 0;
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ASUserJourneyList_1 = require("../ASUserJourneyList");
const ASUserJourney_1 = require("../ASUserJourney");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
class ASUserJourneyManager {
    constructor() { }
    static getInstance() {
        if (!ASUserJourneyManager.instance) {
            ASUserJourneyManager.instance = new ASUserJourneyManager();
        }
        return ASUserJourneyManager.instance;
    }
    addAppUserJourney(userJourneyName, invokedBy) {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function* () {
            const isAppUserJourney = Array.isArray(userJourneyName);
            const userJourneyPayload = isAppUserJourney
                ? userJourneyName.map((ujName) => ({
                    userjourneyName: ujName,
                }))
                : [
                    {
                        userjourneyName: userJourneyName,
                        invokedBy: invokedBy,
                    },
                ];
            try {
                const appId = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getId();
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                return yield client.callApi("POST", `/apps/${appId}/user-journey`, userJourneyPayload);
            }
            catch (err) {
                if (((_a = err === null || err === void 0 ? void 0 : err.response) === null || _a === void 0 ? void 0 : _a.data) && Array.isArray((_b = err.response.data) === null || _b === void 0 ? void 0 : _b.errors)) {
                    throw err.response.data;
                }
                else {
                    throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.ADD_USER_JOURNEY_ERR);
                }
            }
        });
    }
    getAppUserJourney() {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const appId = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().getId();
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/apps/${appId}/user-journey`);
                const asUserJourneyList = new ASUserJourneyList_1.ASUserJourneyList();
                Array.isArray(data) &&
                    data.forEach((item) => asUserJourneyList.addItem(new ASUserJourney_1.ASUserJourney(item)));
                return asUserJourneyList;
            }
            catch (err) {
                if (((_a = err === null || err === void 0 ? void 0 : err.response) === null || _a === void 0 ? void 0 : _a.data) && Array.isArray((_b = err.response.data) === null || _b === void 0 ? void 0 : _b.errors)) {
                    throw err.response.data;
                }
                else {
                    throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.GET_USER_JOURNEY_ERR);
                }
            }
        });
    }
    getUserJourneyDetailsById(userJourneyId) {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("GET", `/user-journey/${userJourneyId}`);
                return new ASUserJourney_1.ASUserJourney(data === null || data === void 0 ? void 0 : data.data);
            }
            catch (err) {
                if (((_a = err === null || err === void 0 ? void 0 : err.response) === null || _a === void 0 ? void 0 : _a.data) && Array.isArray((_b = err.response.data) === null || _b === void 0 ? void 0 : _b.errors)) {
                    throw err.response.data;
                }
                else {
                    throw (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.GET_USER_JOURNEY_ERR);
                }
            }
        });
    }
}
exports.ASUserJourneyManager = ASUserJourneyManager;
