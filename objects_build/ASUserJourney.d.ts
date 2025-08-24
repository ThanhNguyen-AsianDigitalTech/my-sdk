import { ASUserJourneyNode } from "./ASUserJourneyNode";
import { ASScreen } from "./ASScreen";
import { ASObject } from "./ASObject";
import { ASScreenList } from "./ASScreenList";
export declare enum ASUserJourneyNodeType {
    SCREEN = "SCREEN",
    BRANCH = "BRANCH",
    WORKFLOW = "WORKFLOW",
    USER_JOURNEY = "USER_JOURNEY"
}
type USER_JOURNEY_SCREENS = ASScreenList;
export declare class ASUserJourney extends ASObject {
    entryPoint: ASUserJourneyNode | null;
    screens: USER_JOURNEY_SCREENS;
    nodes: ASUserJourneyNode[];
    imageUrl: string;
    constructor(data?: any);
    setEntryPoint(node: ASUserJourneyNode): void;
    getEntryPoint(): ASUserJourneyNode | null;
    getEntryScreen(): ASScreen | undefined;
    getUserJourneyId(): string;
    getUserJourneyName(): string;
    getUserJourneyScreenList(): USER_JOURNEY_SCREENS;
    setImageUrl(imageUrl: string): void;
    getImageUrl(): string;
}
export {};
