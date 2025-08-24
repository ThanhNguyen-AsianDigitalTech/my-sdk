"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASObject = void 0;
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
const ASUtils_1 = require("./main/ASUtils");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
const _1 = require("./");
class ASObject {
    constructor() {
        this.create = (name, version) => {
            this.name = name;
            this.version = version;
        };
        this.rename = (name) => {
            this.name = name;
        };
        this.setId = (id) => {
            this.id = id;
        };
        this.getId = () => {
            return this.id;
        };
        this.setName = (name) => {
            if (!name) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.EMPTY_NAME_VIOLATION);
            }
            if (ASUtils_1.ASUtils.SPECIAL_CHAR_WITH_SPACE_PATTERN.test(name)) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.NAME_SPACES_SPC_CHARACTERS_VIOLATIONS.replace("${name}", `'${name}'`));
            }
            if (this instanceof _1.ASVariable) {
                const currentVariableList = AppStudioSDK_1.AppStudioSDK.getAppManager()
                    .getCurrentApp()
                    .getVariableList();
                const isExist = currentVariableList.getItemByName(name);
                const isCurrentObject = (isExist === null || isExist === void 0 ? void 0 : isExist.getId()) === this.getId();
                if (isExist && isCurrentObject)
                    return;
                if (isExist) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.VAR_EXIST.replace("${variable}", name));
                }
            }
            this.name = name;
        };
        this.getName = () => {
            return this.name;
        };
        this.setLastUpdatedTime = (dateTime) => {
            if (dateTime) {
                this.lastUpdatedTime = dateTime;
            }
            else {
                const timestamp = new Date().toISOString();
                this.lastUpdatedTime = timestamp;
            }
        };
        this.getLastUpdatedTime = () => {
            return this.lastUpdatedTime;
        };
        this.setLastSavedTime = (dateTime) => {
            if (dateTime) {
                this.lastSavedTime = dateTime;
            }
            else {
                const timestamp = new Date().toISOString();
                this.lastSavedTime = timestamp;
            }
        };
        this.getLastSavedTime = () => {
            return this.lastSavedTime;
        };
        this.setVersion = (version) => {
            this.version = version;
        };
        this.getVersion = () => {
            return this.version;
        };
        this.setDescription = (description) => {
            this.description = description;
        };
        this.getDescription = () => {
            return this.description;
        };
        this.setState = (state) => {
            this.state = state;
        };
        this.getState = () => {
            return this.state;
        };
    }
    getDeletable() {
        return this.getDependencyGraph().checkNodeDeletable(this.id);
    }
    getDependencyGraph() {
        return this.dependencyGraph;
    }
    setDependencyGraph(value) {
        this.dependencyGraph = value;
    }
}
exports.ASObject = ASObject;
