import {ASUserJourneyNodeType} from "./ASUserJourney";
import {ASObject} from "./ASObject";
import {ASConfigObject} from "../objects";

export class ASUserJourneyNode extends ASObject {
    public name: string
    public type: ASUserJourneyNodeType
    private invokedBy: ASConfigObject[] = []

    constructor(asUserJourneyNode: ASUserJourneyNode) {
        super()
        const {name, type, id, invokedBy} = asUserJourneyNode || {}
        this.name = name || ''
        this.type = type || ''
        this.id = id || ''
        this.invokedBy = invokedBy || []
    }
}
