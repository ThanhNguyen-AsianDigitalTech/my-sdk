import { ASApp } from "./ASApp";

export class ASAppManager{
    private currentApp: ASApp;

    
    public setCurrentApp = (app: ASApp) => {
        this.currentApp = app
    }

    public getCurrentApp = (): ASApp => {
        return this.currentApp
    }
}