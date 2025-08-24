// SocketService.ts
import { io, Socket } from "socket.io-client";
import { throwError } from "../error-handler/ErrorHandler";
import { ERROR_MESSAGES, Error_Name } from "../error-handler/ErrorConstants";

type SocketEventHandler = () => void;
type SocketErrorHandler = (error: Error) => void;

export class AppStudioSocket {
  private socket: Socket | null = null;
  private readonly url: string;
  private readonly token: string;

  // Optional external handlers
  private onConnectHandler?: SocketEventHandler;
  private onDisconnectHandler?: SocketEventHandler;
  private onConnectErrorHandler?: SocketErrorHandler;

  constructor(
    url: string,
    token: string,
    options?: {
      onConnectSuccess?: SocketEventHandler;
      onDisconnect?: SocketEventHandler;
      onConnectError?: SocketErrorHandler;
    }
  ) {
    this.url = url;
    this.token = token;
    (this.onConnectHandler = options?.onConnectSuccess),
      (this.onDisconnectHandler = options?.onDisconnect),
      (this.onConnectErrorHandler = options?.onConnectError);
  }

  public connect(): void {
    if (this.socket) return;

    this.socket = io(this.url, {
      auth: { token: this.token },
      transports: ["websocket"],
      reconnection: true,
    });

    this.socket.on("connect", () => {
      console.log("Socket connected:", this.socket?.id);
      this.onConnectHandler?.();
    });

    this.socket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
      this.onDisconnectHandler?.();
    });

    this.socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
      this.onConnectErrorHandler?.(err);
    });
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    } else {
      throw throwError(
        ERROR_MESSAGES.SOCKET_NOT_INITIALIZED,
        Error_Name.SOCKET_NOT_INITIALIZED
      );
    }
  }

  public emit(event: string, payload?: any): void {
    if (!this.socket)
      throw throwError(
        ERROR_MESSAGES.SOCKET_NOT_INITIALIZED,
        Error_Name.SOCKET_NOT_INITIALIZED
      );
    this.socket.emit(event, payload);
  }

  public on(event: string, callback: (...args: any[]) => void): void {
    if (!this.socket)
      throw throwError(
        ERROR_MESSAGES.SOCKET_NOT_INITIALIZED,
        Error_Name.SOCKET_NOT_INITIALIZED
      );
    this.socket.on(event, callback);
  }

  public off(event: string, callback?: (...args: any[]) => void): void {
    if (!this.socket)
      throw throwError(
        ERROR_MESSAGES.SOCKET_NOT_INITIALIZED,
        Error_Name.SOCKET_NOT_INITIALIZED
      );
    if (callback) {
      this.socket.off(event, callback);
    } else {
      this.socket.removeAllListeners(event);
    }
  }

  public isConnected(): boolean {
    return !!this.socket?.connected;
  }

  public getSocketId(): string | undefined {
    if (!this.socket)
      throw throwError(
        ERROR_MESSAGES.SOCKET_NOT_INITIALIZED,
        Error_Name.SOCKET_NOT_INITIALIZED
      );
    return this.socket?.id;
  }
}
