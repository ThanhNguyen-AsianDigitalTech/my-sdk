import { ASBranch, ASAppWorkflow, ASScreen, ASVariable, ASNotification } from "../";
import { ASDataTypes, ASEventHandlerTypes, ASPaginationOptions } from "./types";
import { ASClientEnvironmentEnum } from "./enums";
type stepRefType = {
    stepsPrefix: string;
    stepId: string;
    output?: string;
    variable: string;
    path?: string;
    variablesTypeIsArray: boolean;
    notation: "dot" | "jsonPointer";
};
type MappingSource = {
    source: string;
    factor: string;
    self: boolean;
};
export declare class ASUtils {
    static SPECIAL_CHAR_PATTERN: RegExp;
    static SPECIAL_CHAR_WITH_SPACE_PATTERN: RegExp;
    static SCHEMA_PATTERN: RegExp;
    static sanitizeString: (input: string) => string;
    static isEmpty(obj: any): boolean;
    static validateJSONSchemaWithData(schema: any, data: any): void;
    static validateJSONSchemas(schemas: any): void;
    static formatTwoDigitsNumber(n: number): string;
    static createMissingInstances(type: ASEventHandlerTypes, id: string): void;
    static getClientEnvironment(): ASClientEnvironmentEnum;
    static isPathAvailableInSchema(schemas: any, path: string, object?: boolean): boolean | object;
    /**
     * Capitalizes the first letter of a string.
     *
     * @param str - The string to capitalize.
     * @returns string - The input string with the first letter capitalized.
     *
     * @example
     * const capitalized = capitalizeFirstLetter("hello");
     * // Output: "Hello"
     */
    static transformFirstLetterToUpperCase(str: any): string;
    /**
     * Removes spaces from a string.
     *
     * @param str - The string to process.
     * @returns string - The input string without spaces.
     *
     * @example
     * const noSpaces = removeSpaces("hello world");
     * // Output: "helloworld"
     */
    static removeSpaces(str: string): string;
    /**
     * Converts a string to camel case, handling special characters and dots.
     *
     * @param input - The input string to format.
     * @returns string - The formatted string in camel case.
     *
     * @example
     * const camelCased = toCamelCase("hello-world");
     * // Output: "helloWorld"
     */
    static formatToCamelCase(input: string): string;
    /**
     * Determines if there is more data to fetch based on pagination information.
     *
     * @param {PaginationParams} params - The pagination parameters.
     * @param {number} pageSize - The number of records per page.
     * @param {number} pageNumber - The current page number (1-based index).
     * @param {number} totalRecords - The total number of records available.
     * @returns {boolean} - Returns true if there are more records to fetch; otherwise, false.
     */
    static hasMoreData(pageSize: number, pageNumber: number, totalRecords: number): boolean;
    /**
     *
     * @param dataType - accepts the value parsing from workflow schemas and converted into our supported types
     * @returns {string} - if we get dataType as integer this func returns it as number, currently otherwise return same value
     */
    static dataTypeWrapper(dataType: string): ASDataTypes;
    static toCamelCase: (str: string) => string;
    static determineTypeForCombinator(schema: any): string;
    static splitStepOutputInfo: (input: string) => {
        type: string;
        values: string[];
    } | null;
    static convertYamlToJson: (yamlContent: any) => any;
    static convertJsonToYaml: (jsonContent: any) => string;
    static generateSortString: (options: ASPaginationOptions) => string;
    static isValidPng: (file: File) => boolean;
    static extractMappingValue: (input: string | {
        value: string;
    }) => string;
    static extractStepOutputReference(input: string): stepRefType | null;
    private static parseInputString;
    private static parseJsonPointerNotation;
    private static parseDotNotation;
    static parseDependenciesId(value: string): RegExpMatchArray | null;
    static extractDataSourceProperties(input: string): {
        source: string;
        factor: string;
    }[];
    /**
     * Check if the data mapping is encoded
     *
     * @param attribute - A data mapping key to destination
     * @param dataMap - A data mapping reference (e.g., $global.username)
     * @returns boolean
     */
    static isDataMappingEncoded(attribute: string, dataMap: any): boolean;
    /**
     * Check if the data mapping is decoded
     *
     * @param attribute - A data mapping key to destination
     * @param dataMap - A data mapping reference (e.g., $global.username)
     * @returns boolean
     */
    static isDataMappingDecoded(attribute: string, dataMap: any): boolean;
    /**
     * Converts data mapping reference names to their corresponding IDs.
     *
     * @param attribute - A data mapping key to destination
     * @param dataMap - A data mapping reference (e.g., $global.username)
     * @param handler - destination instance to identify ids for key
     * @param screenRef - if we are using screen in data mappings we need to pass screen reference to identify widget and screen parameter ids
     * @param self - we have a scenario under screen's data mapping. it uses it own data mappings enabling this only checking with screen data mappings
     *
     * @returns string
     */
    static encodeDataMapping(attribute: string, dataMap: any, handler?: ASAppWorkflow | ASBranch | ASScreen | ASVariable | string | ASNotification | undefined, screenRef?: ASScreen, self?: boolean): {
        attribute: string;
        dataMap: any;
    };
    /**
     * Converts data mapping reference ids to name (e.g. $global.3839-djd839-393984 -> $global.username)
     *
     * @param attribute - A data mapping key to destination
     * @param dataMap - A data mapping reference (e.g., $global.username)
     * @param handler - destination instance to identify ids for key
     * @param screenRef - if we are using screen in data mappings we need to pass screen reference to identify widget and screen parameter ids
     * @param self - we have a scenario under screen's data mapping. it uses it own data mappings enabling this only checking with screen data mappings
     * @returns string
     */
    static decodeDataMapping(attribute: string, dataMap: any, handler: ASAppWorkflow | ASBranch | ASScreen | ASVariable | string | ASNotification | undefined, screenRef?: ASScreen, self?: boolean): {
        attribute: string;
        dataMap: any;
    };
    static extractDataMappingSources(dataMap: string, sourceId: string): MappingSource[];
    private static parsePointerSegments;
    private static removeArrayIndices;
    private static hasArrayIndices;
    private static hasArrayIndexInPointer;
    static stripRuntimeSyntax(variable: string): string;
}
export {};
