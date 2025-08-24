import { ASApp } from "./ASApp";
export declare class ASAppManager {
    private currentApp;
    setCurrentApp: (app: ASApp) => void;
    getCurrentApp: () => ASApp;
}
