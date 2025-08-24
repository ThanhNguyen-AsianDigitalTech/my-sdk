import { ASObjectList } from "../ASObjectList";
import { ASTheme } from "../ASTheme";
declare class ASThemeLibrary extends ASObjectList<ASTheme> {
    private static instance;
    static getInstance(): ASThemeLibrary;
    fetchThemeData: (sort?: string) => Promise<void>;
}
declare const _default: ASThemeLibrary;
export default _default;
