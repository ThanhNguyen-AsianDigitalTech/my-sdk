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
exports.ASBottomTabNavigationLibrary = void 0;
const ASBottomTabNavigator_1 = require("../ASBottomTabNavigator");
const ASObjectList_1 = require("../ASObjectList");
const uuid_1 = require("uuid");
const ASProperty_1 = require("../ASProperty");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
class ASBottomTabNavigationLibrary extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.fetchBottomTabNavigationData = () => __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const systemNavBars = yield client.callApi("GET", `/nav-bar`);
                const navBarData = (_a = systemNavBars === null || systemNavBars === void 0 ? void 0 : systemNavBars.data) === null || _a === void 0 ? void 0 : _a.data;
                this.clear();
                for (const navBar of navBarData) {
                    const bottomTabNavigator = new ASBottomTabNavigator_1.ASBottomTabNavigator();
                    bottomTabNavigator.setId(navBar === null || navBar === void 0 ? void 0 : navBar.id);
                    bottomTabNavigator.setName(navBar === null || navBar === void 0 ? void 0 : navBar.name);
                    if (Array.isArray(navBar === null || navBar === void 0 ? void 0 : navBar.properties)) {
                        for (const prop of navBar === null || navBar === void 0 ? void 0 : navBar.properties) {
                            const property = new ASProperty_1.ASProperty();
                            property.setName(prop === null || prop === void 0 ? void 0 : prop.name);
                            property.setValue(prop === null || prop === void 0 ? void 0 : prop.value);
                            property.setValueList(prop === null || prop === void 0 ? void 0 : prop.valueList);
                            property.setIsStyleProp(prop === null || prop === void 0 ? void 0 : prop.isStyleProp);
                            property.setType(prop === null || prop === void 0 ? void 0 : prop.type);
                            property.setStyleProp(prop.stylePropName);
                            bottomTabNavigator.getAllProperties().addItem(property);
                        }
                    }
                    this.addItem(bottomTabNavigator);
                }
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.BOTTOM_TB_FETCH_ERR);
            }
        });
        this.cloneByName = (name) => {
            const template = this.getItemByName(name);
            if (!template) {
                throw new Error("Invalid bottom tab navigator template");
            }
            else {
                const bottomTabNavigator = new ASBottomTabNavigator_1.ASBottomTabNavigator();
                bottomTabNavigator.setId((0, uuid_1.v4)());
                bottomTabNavigator.setTemplate(name);
                //cloning app header styles
                for (const prop of template.getAllProperties()) {
                    const property = new ASProperty_1.ASProperty();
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
    static getInstance() {
        if (!ASBottomTabNavigationLibrary._instance) {
            ASBottomTabNavigationLibrary._instance =
                new ASBottomTabNavigationLibrary();
        }
        return ASBottomTabNavigationLibrary._instance;
    }
}
exports.ASBottomTabNavigationLibrary = ASBottomTabNavigationLibrary;
exports.default = ASBottomTabNavigationLibrary.getInstance();
