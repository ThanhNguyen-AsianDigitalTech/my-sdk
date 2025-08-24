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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASBottomTabNavigatorList = void 0;
const ASObjectList_1 = require("./ASObjectList");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ErrorHandler_1 = require("./error-handler/ErrorHandler");
const ASBottomTabNavigationLibrary_1 = __importDefault(require("./main/ASBottomTabNavigationLibrary"));
class ASBottomTabNavigatorList extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.addBottomTabNavigator = (name, template) => __awaiter(this, void 0, void 0, function* () {
            try {
                yield ASBottomTabNavigationLibrary_1.default.fetchBottomTabNavigationData();
                const bottomTabNavigator = ASBottomTabNavigationLibrary_1.default.cloneByName(template);
                bottomTabNavigator.setName(name);
                this.addItem(bottomTabNavigator);
                return bottomTabNavigator;
            }
            catch (err) {
                (0, ErrorHandler_1.throwError)(err, ErrorConstants_1.Error_Name.ADD_BOTTOM_NAVIGATOR_ERR);
            }
        });
    }
}
exports.ASBottomTabNavigatorList = ASBottomTabNavigatorList;
