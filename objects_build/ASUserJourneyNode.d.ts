import { ASUserJourneyNodeType } from "./ASUserJourney";
import { ASObject } from "./ASObject";
export declare class ASUserJourneyNode extends ASObject {
    name: string;
    type: ASUserJourneyNodeType;
    private invokedBy;
    constructor(asUserJourneyNode: ASUserJourneyNode);
}
