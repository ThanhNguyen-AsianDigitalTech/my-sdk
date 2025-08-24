import { ASScreen } from "../ASScreen";
export declare class ASScreenTestCaseGenerator {
    private screen;
    constructor(screen: ASScreen);
    generateTestCaseDefinition: () => void;
    private generateEventTestCases;
    private waitForScreenRenderStep;
}
