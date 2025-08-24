"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASUserJourney = exports.ASUserJourneyNodeType = void 0;
const ASUserJourneyNode_1 = require("./ASUserJourneyNode");
const ASScreen_1 = require("./ASScreen");
const ASObject_1 = require("./ASObject");
const ASScreenList_1 = require("./ASScreenList");
const ASScreenParameter_1 = require("./ASScreenParameter");
var ASUserJourneyNodeType;
(function (ASUserJourneyNodeType) {
    ASUserJourneyNodeType["SCREEN"] = "SCREEN";
    ASUserJourneyNodeType["BRANCH"] = "BRANCH";
    ASUserJourneyNodeType["WORKFLOW"] = "WORKFLOW";
    ASUserJourneyNodeType["USER_JOURNEY"] = "USER_JOURNEY";
})(ASUserJourneyNodeType = exports.ASUserJourneyNodeType || (exports.ASUserJourneyNodeType = {}));
class ASUserJourney extends ASObject_1.ASObject {
    constructor(data) {
        super();
        if (data) {
            const { entryPoint = null, id, name, screens, nodes } = data || {};
            this.entryPoint = entryPoint ? new ASUserJourneyNode_1.ASUserJourneyNode(entryPoint) : null;
            this.id = id;
            this.name = name;
            const _screenList = new ASScreenList_1.ASScreenList();
            screens.map((_screen) => {
                var _a;
                const newScreen = new ASScreen_1.ASScreen(_screen === null || _screen === void 0 ? void 0 : _screen.name);
                ((_a = _screen === null || _screen === void 0 ? void 0 : _screen.screenParams) !== null && _a !== void 0 ? _a : []).forEach((param) => {
                    const paramObject = param;
                    const paramInstance = new ASScreenParameter_1.ASScreenParameter();
                    paramInstance.setId(paramObject.id);
                    paramInstance.setDataType(paramObject.type);
                    paramInstance.setName(paramObject.name);
                    newScreen.getScreenParams().addItem(paramInstance);
                });
                _screenList.addItem(newScreen);
            });
            this.screens = _screenList;
            this.nodes = Array.isArray(nodes)
                ? nodes.map((_node) => {
                    return new ASUserJourneyNode_1.ASUserJourneyNode(_node);
                })
                : [];
        }
    }
    setEntryPoint(node) {
        this.entryPoint = node;
    }
    getEntryPoint() {
        return this.entryPoint;
    }
    getEntryScreen() {
        var _a;
        return this.screens.getItemByName(((_a = this.entryPoint) === null || _a === void 0 ? void 0 : _a.getName()) || "");
    }
    getUserJourneyId() {
        return this.id;
    }
    getUserJourneyName() {
        return this.name;
    }
    getUserJourneyScreenList() {
        return this.screens;
    }
    setImageUrl(imageUrl) {
        this.imageUrl = imageUrl;
    }
    getImageUrl() {
        return this.imageUrl;
    }
}
exports.ASUserJourney = ASUserJourney;
