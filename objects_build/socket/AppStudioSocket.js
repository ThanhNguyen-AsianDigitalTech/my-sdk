"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppStudioSocket = void 0;
// SocketService.ts
const socket_io_client_1 = require("socket.io-client");
const ErrorHandler_1 = require("../error-handler/ErrorHandler");
const ErrorConstants_1 = require("../error-handler/ErrorConstants");
class AppStudioSocket {
    constructor(url, token, options) {
        this.socket = null;
        this.url = url;
        this.token = token;
        (this.onConnectHandler = options === null || options === void 0 ? void 0 : options.onConnectSuccess),
            (this.onDisconnectHandler = options === null || options === void 0 ? void 0 : options.onDisconnect),
            (this.onConnectErrorHandler = options === null || options === void 0 ? void 0 : options.onConnectError);
    }
    connect() {
        if (this.socket)
            return;
        this.socket = (0, socket_io_client_1.io)(this.url, {
            auth: { token: this.token },
            transports: ["websocket"],
            reconnection: true,
        });
        this.socket.on("connect", () => {
            var _a, _b;
            console.log("Socket connected:", (_a = this.socket) === null || _a === void 0 ? void 0 : _a.id);
            (_b = this.onConnectHandler) === null || _b === void 0 ? void 0 : _b.call(this);
        });
        this.socket.on("disconnect", (reason) => {
            var _a;
            console.log("Socket disconnected:", reason);
            (_a = this.onDisconnectHandler) === null || _a === void 0 ? void 0 : _a.call(this);
        });
        this.socket.on("connect_error", (err) => {
            var _a;
            console.error("Socket connection error:", err.message);
            (_a = this.onConnectErrorHandler) === null || _a === void 0 ? void 0 : _a.call(this, err);
        });
    }
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
        else {
            throw (0, ErrorHandler_1.throwError)(ErrorConstants_1.ERROR_MESSAGES.SOCKET_NOT_INITIALIZED, ErrorConstants_1.Error_Name.SOCKET_NOT_INITIALIZED);
        }
    }
    emit(event, payload) {
        if (!this.socket)
            throw (0, ErrorHandler_1.throwError)(ErrorConstants_1.ERROR_MESSAGES.SOCKET_NOT_INITIALIZED, ErrorConstants_1.Error_Name.SOCKET_NOT_INITIALIZED);
        this.socket.emit(event, payload);
    }
    on(event, callback) {
        if (!this.socket)
            throw (0, ErrorHandler_1.throwError)(ErrorConstants_1.ERROR_MESSAGES.SOCKET_NOT_INITIALIZED, ErrorConstants_1.Error_Name.SOCKET_NOT_INITIALIZED);
        this.socket.on(event, callback);
    }
    off(event, callback) {
        if (!this.socket)
            throw (0, ErrorHandler_1.throwError)(ErrorConstants_1.ERROR_MESSAGES.SOCKET_NOT_INITIALIZED, ErrorConstants_1.Error_Name.SOCKET_NOT_INITIALIZED);
        if (callback) {
            this.socket.off(event, callback);
        }
        else {
            this.socket.removeAllListeners(event);
        }
    }
    isConnected() {
        var _a;
        return !!((_a = this.socket) === null || _a === void 0 ? void 0 : _a.connected);
    }
    getSocketId() {
        var _a;
        if (!this.socket)
            throw (0, ErrorHandler_1.throwError)(ErrorConstants_1.ERROR_MESSAGES.SOCKET_NOT_INITIALIZED, ErrorConstants_1.Error_Name.SOCKET_NOT_INITIALIZED);
        return (_a = this.socket) === null || _a === void 0 ? void 0 : _a.id;
    }
}
exports.AppStudioSocket = AppStudioSocket;
