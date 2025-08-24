import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { ASUserJourneyList } from "../ASUserJourneyList";
import { ASUserJourney } from "../ASUserJourney";
import { throwError } from "../error-handler/ErrorHandler";
import { Error_Name } from "../error-handler/ErrorConstants";
import { ASUserJourneyNode } from "../ASUserJourneyNode";
import { AxiosResponse } from "axios";

export class ASUserJourneyManager {
    private static instance: ASUserJourneyManager;

    private constructor() {}

    public static getInstance(): ASUserJourneyManager {
        if (!ASUserJourneyManager.instance) {
            ASUserJourneyManager.instance = new ASUserJourneyManager();
        }
        return ASUserJourneyManager.instance;
    }

    public async addAppUserJourney(
        userJourneyName: string | string[],
        invokedBy?: ASUserJourneyNode | any
    ): Promise<AxiosResponse<any, any>> {
        const isAppUserJourney = Array.isArray(userJourneyName);
        const userJourneyPayload: any = isAppUserJourney
            ? userJourneyName.map((ujName: string) => ({
                userjourneyName: ujName,
            }))
            : [
                {
                    userjourneyName: userJourneyName,
                    invokedBy: invokedBy,
                },
            ];

        try {
            const appId = AppStudioSDK.getAppManager().getCurrentApp().getId();
            const client = await AppStudioSDK.getApiClient();
            return await client.callApi("POST", `/apps/${appId}/user-journey`, userJourneyPayload);
        } catch (err: any) {
            if (err?.response?.data && Array.isArray(err.response.data?.errors)) {
                throw err.response.data;
            } else {
                throw throwError(err, Error_Name.ADD_USER_JOURNEY_ERR);
            }
        }
    }

    public async getAppUserJourney(): Promise<ASUserJourneyList> {
        try {
            const appId = AppStudioSDK.getAppManager().getCurrentApp().getId();
            const client = await AppStudioSDK.getApiClient();
            const { data } = await client.callApi("GET", `/apps/${appId}/user-journey`);
            const asUserJourneyList = new ASUserJourneyList();
            Array.isArray(data) &&
            data.forEach((item) => asUserJourneyList.addItem(new ASUserJourney(item)));
            return asUserJourneyList;
        } catch (err: any) {
            if (err?.response?.data && Array.isArray(err.response.data?.errors)) {
                throw err.response.data;
            } else {
                throw throwError(err, Error_Name.GET_USER_JOURNEY_ERR);
            }
        }
    }

    public async getUserJourneyDetailsById(userJourneyId:string): Promise<ASUserJourney> {
        try {
            const client = await AppStudioSDK.getApiClient();
            const {data} = await client.callApi("GET", `/user-journey/${userJourneyId}`);
            return new ASUserJourney(data?.data)
        } catch (err: any) {
            if (err?.response?.data && Array.isArray(err.response.data?.errors)) {
                throw err.response.data;
            } else {
                throw throwError(err, Error_Name.GET_USER_JOURNEY_ERR);
            }
        }
    }
}
