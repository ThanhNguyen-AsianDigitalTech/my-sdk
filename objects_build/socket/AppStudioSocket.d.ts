type SocketEventHandler = () => void;
type SocketErrorHandler = (error: Error) => void;
export declare class AppStudioSocket {
    private socket;
    private readonly url;
    private readonly token;
    private onConnectHandler?;
    private onDisconnectHandler?;
    private onConnectErrorHandler?;
    constructor(url: string, token: string, options?: {
        onConnectSuccess?: SocketEventHandler;
        onDisconnect?: SocketEventHandler;
        onConnectError?: SocketErrorHandler;
    });
    connect(): void;
    disconnect(): void;
    emit(event: string, payload?: any): void;
    on(event: string, callback: (...args: any[]) => void): void;
    off(event: string, callback?: (...args: any[]) => void): void;
    isConnected(): boolean;
    getSocketId(): string | undefined;
}
export {};
