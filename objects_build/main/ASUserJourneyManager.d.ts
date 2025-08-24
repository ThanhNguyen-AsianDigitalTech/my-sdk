import { ASUserJourneyList } from "../ASUserJourneyList";
import { ASUserJourney } from "../ASUserJourney";
import { ASUserJourneyNode } from "../ASUserJourneyNode";
import { AxiosResponse } from "axios";
export declare class ASUserJourneyManager {
    private static instance;
    private constructor();
    static getInstance(): ASUserJourneyManager;
    addAppUserJourney(userJourneyName: string | string[], invokedBy?: ASUserJourneyNode | any): Promise<AxiosResponse<any, any>>;
    getAppUserJourney(): Promise<ASUserJourneyList>;
    getUserJourneyDetailsById(userJourneyId: string): Promise<ASUserJourney>;
}
