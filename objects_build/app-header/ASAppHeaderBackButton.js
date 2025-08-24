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
exports.ASAppHeaderBackButton = void 0;
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
class ASAppHeaderBackButton {
    constructor(parentRef) {
        this.isEnabled = true;
        this.size = 24;
        this.isLargerBackButton = false;
        this.parentRef = parentRef;
    }
    getIsEnabled() {
        return this.isEnabled;
    }
    setIsEnabled(enabled) {
        this.isEnabled = enabled;
    }
    setIcon(icon) {
        this.icon = icon;
    }
    getIcon() {
        return this.icon;
    }
    uploadIcon(file) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const formData = new FormData();
                formData.set("file", file);
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                const { data } = yield client.callApi("PUT", `/app-bars/${this.parentRef.getId()}/back-button`, formData);
                const fileUrl = data.data.backButton.icon;
                this.icon = fileUrl;
            }
            catch (err) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.UPLOAD_ICON_FAILED);
            }
        });
    }
    setColor(color) {
        this.color = color;
    }
    getColor() {
        return this.color;
    }
    setSize(size) {
        this.size = size;
    }
    getSize() {
        return this.size;
    }
    setIsLargerBackButton(largerBackButton) {
        this.isLargerBackButton = largerBackButton;
    }
    getIsLargerBackButton() {
        return this.isLargerBackButton;
    }
    save() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const formData = new FormData();
                formData.set("isEnabled", String(this.isEnabled));
                formData.set("color", this.color);
                formData.set("size", String(this.size));
                formData.set("isLargerBackButton", String(this.isLargerBackButton));
                if (this.icon) {
                    formData.set("icon", this.icon);
                }
                const client = yield AppStudioSDK_1.AppStudioSDK.getApiClient();
                yield client.callApi("PUT", `/app-bars/${this.parentRef.getId()}/back-button`, formData);
            }
            catch (err) {
                throw new Error(ErrorConstants_1.ERROR_MESSAGES.UPLOAD_ICON_FAILED);
            }
        });
    }
}
exports.ASAppHeaderBackButton = ASAppHeaderBackButton;
