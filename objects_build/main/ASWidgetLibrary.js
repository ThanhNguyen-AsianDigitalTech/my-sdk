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
exports.ASWidgetLibrary = void 0;
const ASWidget_1 = require("../ASWidget");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const uuid_1 = require("uuid");
const __1 = require("..");
// import { categories, widgets } from "../sample-data/sample-widget-data.json";
class ASWidgetLibrary {
    constructor() {
        this.widgets = [];
        this.categories = [];
        this.getWidgets = (category = "", userWidgets = false) => __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                const pageSize = 15;
                let pageNumber = 1;
                let hasMoreData = true;
                let totalRecords = 0;
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                while (hasMoreData) {
                    const widgetLibData = yield client.callApi("GET", `/widget-libraries`, undefined, { pageNumber: pageNumber, pageSize: pageSize });
                    const widgetData = (_a = widgetLibData === null || widgetLibData === void 0 ? void 0 : widgetLibData.data) === null || _a === void 0 ? void 0 : _a.data;
                    // this.categories = widgetLibData?.data?.data?.categories;
                    for (const widget of widgetData) {
                        const widgetInstance = new ASWidget_1.ASWidget(widget === null || widget === void 0 ? void 0 : widget.type);
                        widgetInstance.setId(widget === null || widget === void 0 ? void 0 : widget.id);
                        if (widget === null || widget === void 0 ? void 0 : widget.category) {
                            widgetInstance.setCategory(widget === null || widget === void 0 ? void 0 : widget.category);
                        }
                        if (widget === null || widget === void 0 ? void 0 : widget.dataType) {
                            widgetInstance.setDataType(widget === null || widget === void 0 ? void 0 : widget.dataType);
                        }
                        if (widget === null || widget === void 0 ? void 0 : widget.icon) {
                            widgetInstance.setIcon(widget === null || widget === void 0 ? void 0 : widget.icon);
                        }
                        if (widget === null || widget === void 0 ? void 0 : widget.isUserWidget) {
                            widgetInstance.setIsUserWidget(widget === null || widget === void 0 ? void 0 : widget.isUserWidget);
                        }
                        if (widget === null || widget === void 0 ? void 0 : widget.wrapper) {
                            widgetInstance.setWrapper(widget === null || widget === void 0 ? void 0 : widget.wrapper);
                        }
                        if (widget === null || widget === void 0 ? void 0 : widget.validationSupported) {
                            widgetInstance.setSupportedValidationRules(widget === null || widget === void 0 ? void 0 : widget.validationSupported);
                        }
                        if (widget === null || widget === void 0 ? void 0 : widget.properties) {
                            for (const property of widget === null || widget === void 0 ? void 0 : widget.properties) {
                                const propertyInstance = widgetInstance.addProperty(property === null || property === void 0 ? void 0 : property.name, property === null || property === void 0 ? void 0 : property.value, property === null || property === void 0 ? void 0 : property.isStyleProp, property === null || property === void 0 ? void 0 : property.styleProp, property === null || property === void 0 ? void 0 : property.type, "", (property === null || property === void 0 ? void 0 : property.valueList) || []);
                                propertyInstance.setCategory(property === null || property === void 0 ? void 0 : property.category);
                                propertyInstance.setDescription(property === null || property === void 0 ? void 0 : property.description);
                                propertyInstance.setPropertyParameterMapping((property === null || property === void 0 ? void 0 : property.propertyParameterMapping) || {});
                            }
                        }
                        this.widgets = [...this.widgets, widgetInstance];
                    }
                    const pagingInfo = (_b = widgetLibData.data) === null || _b === void 0 ? void 0 : _b.paging;
                    totalRecords = pagingInfo === null || pagingInfo === void 0 ? void 0 : pagingInfo.totalRecords;
                    hasMoreData = __1.ASUtils.hasMoreData(pageSize, pageNumber, totalRecords);
                    pageNumber++;
                }
                return this.widgets;
            }
            catch (err) {
                console.log(err);
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.WDGT_GET_ERR);
            }
        });
        this.getCategories = () => {
            return this.categories;
        };
        this.getWidgetByType = (type) => {
            try {
                if (this.widgets && this.widgets.length > 0) {
                    return this.findWidget(type);
                }
                else {
                    throw new Error("Widget Library not initialized");
                }
            }
            catch (e) {
                throw new Error(`Cannot find widget data (${type}).`);
            }
        };
        this.findWidget = (type) => {
            const findWidget = this.widgets.find((widget) => widget.getType() === type);
            if (!findWidget) {
                throw new Error(`Widget with type '${type}' not found.`);
            }
            return findWidget;
        };
        this.cloneBaseWidget = (widgetType) => __awaiter(this, void 0, void 0, function* () {
            try {
                const findWidget = this.getWidgetByType(widgetType);
                // const cloneWidget: newASWidget = {
                //   ...findWidget,
                // };
                const cloneWidget = new ASWidget_1.ASWidget(findWidget.getType());
                cloneWidget.setCategory(findWidget.getCategory());
                cloneWidget.setDataType(findWidget.getDataType());
                cloneWidget.setIsUserWidget(findWidget.getIsUserWidget());
                cloneWidget.setWrapper(findWidget.getWrapper());
                cloneWidget.setSupportedValidationRules(findWidget.getSupportedValidationRules());
                cloneWidget.setId((0, uuid_1.v4)());
                if (findWidget.getAllProperties()) {
                    for (const property of findWidget.getAllProperties()) {
                        const propertyInstance = cloneWidget.addProperty(property === null || property === void 0 ? void 0 : property.getName(), property === null || property === void 0 ? void 0 : property.getValue(), property === null || property === void 0 ? void 0 : property.getIsStyleProp(), property === null || property === void 0 ? void 0 : property.getStyleProp(), property === null || property === void 0 ? void 0 : property.getType(), "", (property === null || property === void 0 ? void 0 : property.getValueList()) || []);
                        propertyInstance.setId((0, uuid_1.v4)());
                        propertyInstance.setCategory(property === null || property === void 0 ? void 0 : property.getCategory());
                        propertyInstance.setDescription(property === null || property === void 0 ? void 0 : property.getDescription());
                        propertyInstance.setPropertyParameterMapping((property === null || property === void 0 ? void 0 : property.getPropertyParameterMapping()) || {});
                    }
                }
                return cloneWidget;
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.WDGT_GET_PRPT_ERR);
                throw err;
            }
        });
        this.getWidgetPropertiesByType = (type) => {
            const props = [];
            const findWidget = this.getWidgetByType(type);
            const properties = findWidget.getAllProperties();
            properties.map((property) => props.push(property));
            return props;
        };
    }
    static getInstance() {
        if (!ASWidgetLibrary._instance) {
            ASWidgetLibrary._instance = new ASWidgetLibrary();
        }
        return ASWidgetLibrary._instance;
    }
}
exports.ASWidgetLibrary = ASWidgetLibrary;
// export const ASWidgetLibrary = WidgetLibrary.getInstance();
exports.default = ASWidgetLibrary.getInstance();
