"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASUtils = void 0;
const constants_1 = require("../assets/constants");
const __1 = require("../");
const enums_1 = require("./enums");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
const yaml_1 = __importDefault(require("yaml"));
const ajv_1 = __importDefault(require("ajv"));
const uuid_1 = require("uuid");
const ASDependencyGraph_1 = require("../dependency-graph/ASDependencyGraph");
class ASUtils {
    static isEmpty(obj) {
        if (obj === null || undefined) {
            return true;
        }
        return Object.keys(obj).length === 0;
    }
    static validateJSONSchemaWithData(schema, data) {
        const ajv = new ajv_1.default(constants_1.AJV_OPTIONS);
        try {
            const validate = ajv.compile(schema); // Compile the schema
            const valid = validate(data); // Validate the data against the schema
            if (!valid) {
                const ajvError = ajv.errorsText(validate.errors, { separator: "\n" });
                throw new Error(`Data validation failed: ${ajvError}`);
            }
        }
        catch (err) {
            if (err instanceof Error) {
                const customErrorMessage = `Error validating data against schema: ${err.message}`;
                throw new Error(customErrorMessage);
            }
        }
    }
    static validateJSONSchemas(schemas) {
        const ajv = new ajv_1.default(constants_1.AJV_OPTIONS);
        for (const key in schemas) {
            if (schemas.hasOwnProperty(key)) {
                const schemaName = key;
                try {
                    const schemaObj = schemas[key];
                    const valid = ajv.validateSchema(schemaObj);
                    if (!valid) {
                        // Get AJV's error and rethrow it with a custom message
                        const ajvError = ajv.errorsText(ajv.errors, { separator: "\n" });
                        throw new Error(`Schema validation failed for ${schemaName}: ${ajvError}`);
                    }
                }
                catch (err) {
                    if (err instanceof Error) {
                        throw new Error(err.message);
                    }
                }
            }
        }
    }
    static formatTwoDigitsNumber(n) {
        return n < 10 ? `0${n}` : `${n}`;
    }
    static createMissingInstances(type, id) {
        const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
        switch (type) {
            case "SCREEN":
                {
                    if (!currentApp.getScreenList().isItemExist(id)) {
                        const screenName = currentApp.generateScreenName();
                        const screen = new __1.ASScreen(screenName);
                        screen.setId(id);
                        screen.setState(enums_1.ASStateTypes.INITIALIZED);
                        currentApp.getScreenList().addItem(screen);
                        screen.setDependencyGraph(currentApp.getDependencyGraph());
                        currentApp.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                            id: screen.getId(),
                            type: "SCREEN",
                        }));
                    }
                }
                break;
            case "BRANCH":
                {
                    if (!currentApp.getBranchList().isItemExist(id)) {
                        const branch = new __1.ASBranch();
                        branch.setId(id);
                        branch.setState(enums_1.ASStateTypes.INITIALIZED);
                        currentApp.getBranchList().addItem(branch);
                        branch.setDependencyGraph(currentApp.getDependencyGraph());
                        currentApp.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                            id: branch.getId(),
                            type: "BRANCH",
                        }));
                    }
                }
                break;
            // case "NOTIFICATION": {
            //   if (!currentApp.getNotificationList().isItemExist(name)) {
            //     const notification = new ASNotification(name, "", "");
            //     notification.setState(ASStateTypes.INITIALIZED);
            //     currentApp.getNotificationList().addItem(notification);
            //   }
            // }
            case "WORKFLOW": {
                if (!currentApp.getWorkflowMappingList().isItemExist(id)) {
                    const appWorkflow = new __1.ASAppWorkflow();
                    appWorkflow.setId(id);
                    appWorkflow.setState(enums_1.ASStateTypes.INITIALIZED);
                    currentApp.getWorkflowMappingList().addItem(appWorkflow);
                    appWorkflow.setDependencyGraph(currentApp.getDependencyGraph());
                    currentApp.getDependencyGraph().addDependencyNode(new ASDependencyGraph_1.ASDependencyNode({
                        id: appWorkflow.getId(),
                        type: "WORKFLOW",
                    }));
                }
            }
        }
    }
    static getClientEnvironment() {
        if (typeof process !== "undefined" &&
            !!process.versions &&
            !!process.versions.node) {
            // If process.versions.node exists, it means we're in a NodeJS environment
            return enums_1.ASClientEnvironmentEnum.NODE_JS;
        }
        else if (typeof window !== "undefined" &&
            window["React"] !== undefined) {
            // If the React global object exists, it means we're in a ReactJS environment
            return enums_1.ASClientEnvironmentEnum.REACT_JS;
        }
        // Optionally return undefined or a default string if neither environment is detected
        return enums_1.ASClientEnvironmentEnum.UNKNOWN;
    }
    static isPathAvailableInSchema(schemas, path, object = false) {
        // Validate inputs
        if (!schemas || !path) {
            return false;
        }
        // Remove the initial '#/schemas/' from the path and split the rest by '/'
        const pathSegments = path.replace(/^#\/schemas\//, "").split("/");
        // Ensure there are at least two segments: schema name and at least one property
        if (pathSegments.length < 2) {
            return false;
        }
        // Extract schema name and remaining path segments
        const schemaName = pathSegments[0];
        const remainingPathSegments = pathSegments.slice(1);
        // Access the specified schema
        const schema = schemas[schemaName];
        if (!schema || schema.type !== "object" || !schema.properties) {
            return false;
        }
        // Traverse the schema object based on the remaining path segments
        let current = schema.properties;
        for (const segment of remainingPathSegments) {
            if (Array.isArray(current)) {
                // Handle array items if current is an array
                if (current.length > 0 &&
                    typeof current[0] === "object" &&
                    current[0].properties) {
                    current = current[0].properties; // Navigate into the object schema
                }
                else {
                    return false;
                }
            }
            else if (current.items) {
                // If current level has items (for arrays)
                current = current.items;
                // If the current segment is expected to be inside array items
                if (Array.isArray(current)) {
                    if (current.length > 0 &&
                        typeof current[0] === "object" &&
                        current[0].properties) {
                        current = current[0].properties; // Navigate into the object schema
                    }
                    else {
                        return false;
                    }
                }
            }
            if (current && typeof current === "object") {
                if (current.properties && segment in current.properties) {
                    current = current.properties[segment];
                }
                else if (current.items &&
                    current.items.properties &&
                    segment in current.items.properties) {
                    current = current.items.properties[segment];
                }
                else if (segment in current) {
                    current = current[segment];
                }
                else {
                    return false;
                }
            }
            else {
                return false;
            }
        }
        return object ? current : true;
    }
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
    static transformFirstLetterToUpperCase(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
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
    static removeSpaces(str) {
        return str.replace(/\s+/g, "");
    }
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
    static formatToCamelCase(input) {
        if (!input)
            return "";
        if (input.includes(".")) {
            const parts = input.split(".");
            const camelCasedParts = parts.map((part, index) => {
                if (index === parts.length - 1) {
                    return part;
                }
                return part.replace(/[-_\/\s](.)/g, (_, group1) => group1.toUpperCase());
            });
            return camelCasedParts.join(".");
        }
        else {
            return input
                .replace(/[-_\/\s](.)/g, (_, group1) => group1.toUpperCase())
                .replace(/[-_\/\s]/g, "")
                .replace(/^\w/, (c) => c.toLowerCase());
        }
    }
    /**
     * Determines if there is more data to fetch based on pagination information.
     *
     * @param {PaginationParams} params - The pagination parameters.
     * @param {number} pageSize - The number of records per page.
     * @param {number} pageNumber - The current page number (1-based index).
     * @param {number} totalRecords - The total number of records available.
     * @returns {boolean} - Returns true if there are more records to fetch; otherwise, false.
     */
    static hasMoreData(pageSize, pageNumber, totalRecords) {
        // Calculate the total number of pages, rounding up to account for any remaining records
        const totalPages = Math.ceil(totalRecords / pageSize);
        // Return true if the current page number is less than the total number of pages,
        // indicating that there is more data to fetch.
        return pageNumber < totalPages;
    }
    /**
     *
     * @param dataType - accepts the value parsing from workflow schemas and converted into our supported types
     * @returns {string} - if we get dataType as integer this func returns it as number, currently otherwise return same value
     */
    static dataTypeWrapper(dataType) {
        if (dataType === "integer") {
            return "number";
        }
        return dataType;
    }
    static determineTypeForCombinator(schema) {
        for (const combinator of constants_1.SUB_SCHEMA_TYPES) {
            if (schema[combinator]) {
                const subschemas = schema[combinator];
                // Extract types from subschemas
                const types = subschemas
                    .map((subschema) => subschema === null || subschema === void 0 ? void 0 : subschema.type)
                    .filter((type) => !!type); // Ensure type is defined
                // Check if all types are the same
                if (types.length > 0 && types.every((type) => type === types[0])) {
                    return types[0]; // Return the common type
                }
                return "composition"; // Return composition if types are mixed or undefined
            }
        }
        // If no combinator is found, return the schema's type or "undefined"
        return (schema === null || schema === void 0 ? void 0 : schema.type) || "undefined";
    }
    static extractStepOutputReference(input) {
        if (!input.startsWith("$steps."))
            return null;
        const { beforePointer, pointerPath, notation } = this.parseInputString(input);
        const parts = beforePointer.split(".");
        if (parts.length < 3)
            return null;
        const [stepsPrefix, stepId, third] = parts;
        const fourth = parts[3];
        const hasOutputsKeyword = third === "outputs";
        if (notation === "jsonPointer") {
            return this.parseJsonPointerNotation(stepsPrefix, stepId, third, fourth, pointerPath, hasOutputsKeyword);
        }
        else {
            return this.parseDotNotation(stepsPrefix, stepId, third, fourth, parts, hasOutputsKeyword);
        }
    }
    static parseInputString(input) {
        const hashIndex = input.indexOf("#");
        if (hashIndex !== -1) {
            return {
                beforePointer: input.substring(0, hashIndex),
                pointerPath: input.substring(hashIndex + 1),
                notation: "jsonPointer",
            };
        }
        return {
            beforePointer: input,
            pointerPath: undefined,
            notation: "dot",
        };
    }
    static parseJsonPointerNotation(stepsPrefix, stepId, third, fourth, pointerPath, hasOutputsKeyword) {
        let variable;
        let finalPointerPath = pointerPath;
        let variablesTypeIsArray = false;
        if (hasOutputsKeyword) {
            if (!fourth && pointerPath) {
                const segments = this.parsePointerSegments(pointerPath);
                fourth = segments.variable;
                finalPointerPath = segments.remainingPath;
                variablesTypeIsArray = segments.hasArrayIndex;
            }
            else {
                variablesTypeIsArray = this.hasArrayIndexInPointer(pointerPath);
            }
            variable = fourth ? this.removeArrayIndices(fourth) : "";
        }
        else {
            variable = this.removeArrayIndices(third);
            variablesTypeIsArray = this.hasArrayIndexInPointer(pointerPath);
        }
        return Object.assign(Object.assign({ stepsPrefix,
            stepId }, (hasOutputsKeyword && { output: third })), { variable, path: finalPointerPath || undefined, variablesTypeIsArray, notation: "jsonPointer" });
    }
    static parseDotNotation(stepsPrefix, stepId, third, fourth, parts, hasOutputsKeyword) {
        if (hasOutputsKeyword) {
            if (!fourth)
                return null;
            const variable = this.removeArrayIndices(fourth);
            const path = parts.length > 4 ? parts.slice(4).join(".") : undefined;
            const variablesTypeIsArray = this.hasArrayIndices(fourth) || this.hasArrayIndices(path);
            return {
                stepsPrefix,
                stepId,
                output: third,
                variable,
                path,
                variablesTypeIsArray,
                notation: "dot",
            };
        }
        else {
            const variable = this.removeArrayIndices(third);
            const path = parts.length > 3 ? parts.slice(3).join(".") : undefined;
            const variablesTypeIsArray = this.hasArrayIndices(third) || this.hasArrayIndices(path);
            return {
                stepsPrefix,
                stepId,
                variable,
                path,
                variablesTypeIsArray,
                notation: "dot",
            };
        }
    }
    static parseDependenciesId(value) {
        return value.match(/\b[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b/gi);
    }
    static extractDataSourceProperties(input) {
        const results = [];
        // Match $global.<uuid> (only), or $<uuid>[.factor1[.factor2...]]
        const regex = /\$(?:global\.([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}))|\$([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})(?:\.([a-zA-Z0-9_.-]+))?/g;
        let match;
        while ((match = regex.exec(input)) !== null) {
            if (match[1]) {
                // $global.<uuid>
                results.push({ source: match[1], factor: match[1] });
            }
            else if (match[2]) {
                // $<uuid>[.factor1[.factor2...]]
                const uuid = match[2];
                const factor = match[3] === undefined ? uuid : match[3];
                results.push({ source: uuid, factor });
            }
        }
        return results;
    }
    /**
     * Check if the data mapping is encoded
     *
     * @param attribute - A data mapping key to destination
     * @param dataMap - A data mapping reference (e.g., $global.username)
     * @returns boolean
     */
    static isDataMappingEncoded(attribute, dataMap) {
        var _a;
        // If attribute is a valid uuid or dataMap is containing uuidv4 -> Already encode -> Skip encoding
        const isAttributeAlreadyEncode = typeof attribute === "string" && (0, uuid_1.validate)(attribute);
        const uuidv4Regex = /[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/gi;
        const isDataMapAlreadyEncode = typeof dataMap === "string" &&
            ((_a = dataMap.match(uuidv4Regex)) !== null && _a !== void 0 ? _a : []).length > 0;
        return isAttributeAlreadyEncode || isDataMapAlreadyEncode;
    }
    /**
     * Check if the data mapping is decoded
     *
     * @param attribute - A data mapping key to destination
     * @param dataMap - A data mapping reference (e.g., $global.username)
     * @returns boolean
     */
    static isDataMappingDecoded(attribute, dataMap) {
        var _a;
        const isAttributeAlreadyDecode = typeof attribute === "string" && !(0, uuid_1.validate)(attribute);
        const uuidv4Regex = /[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/gi;
        const isDataMapAlreadyDecode = typeof dataMap === "string" &&
            ((_a = dataMap.match(uuidv4Regex)) !== null && _a !== void 0 ? _a : []).length === 0;
        return isAttributeAlreadyDecode && isDataMapAlreadyDecode;
    }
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
    static encodeDataMapping(attribute, dataMap, handler, screenRef, self = false) {
        var _a, _b, _c, _d, _e;
        if (this.isDataMappingEncoded(attribute, dataMap)) {
            return { attribute, dataMap };
        }
        let encodedAttribute = attribute;
        //encoding attribute of data mapping
        if (handler instanceof __1.ASScreen) {
            const screenParameter = handler
                .getScreenParams()
                .getItemByName(attribute);
            encodedAttribute = screenParameter.getId();
        }
        else if (handler instanceof __1.ASAppWorkflow) {
            const workflowInput = handler
                .getWorkflow()
                .getInputs()
                .find((input) => input.getName() === attribute);
            encodedAttribute = (_a = workflowInput.getId()) !== null && _a !== void 0 ? _a : "";
        }
        //handling screen's data mapping with widgets
        if (self) {
            const widget = screenRef === null || screenRef === void 0 ? void 0 : screenRef.getWidgetList().getItemByName(attribute);
            encodedAttribute = (_b = widget === null || widget === void 0 ? void 0 : widget.getId()) !== null && _b !== void 0 ? _b : "";
        }
        //this function handles only string cases, so if we receive any other value that string we are returning original value
        if (typeof dataMap !== "string")
            return { attribute: encodedAttribute, dataMap };
        // Match valid $-based references like $form.username, $global.token
        const matchingReferences = dataMap.match(/\$[a-zA-Z_]\w*(\.\w+|\[\d+\])*/g);
        //if we doesn't found any references returning original value
        if (!(matchingReferences === null || matchingReferences === void 0 ? void 0 : matchingReferences.length))
            return { attribute: encodedAttribute, dataMap };
        const references = [];
        const seen = new Set();
        const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
        // Step 1: Extract unique references and resolve IDs
        for (const ref of matchingReferences || []) {
            const parts = ref.split(".");
            if (parts.length < 2)
                continue;
            const rawPrefix = parts[0]; // e.g., "$form" or "$authworkflow"
            const secondPart = (_e = (_d = (_c = parts[1]) === null || _c === void 0 ? void 0 : _c.match(/^([^\[\]]+)/)) === null || _d === void 0 ? void 0 : _d[1]) !== null && _e !== void 0 ? _e : ""; // e.g., "username"
            const instanceKey = rawPrefix.slice(1); // remove "$"
            let instance;
            let name;
            let id = "";
            // Handling each type separately
            if (instanceKey === "form") {
                instance = "form";
                name = secondPart;
                // get the widget from reference screen widget list
                const widgetId = screenRef === null || screenRef === void 0 ? void 0 : screenRef.getWidgetList().getItemByName(name);
                id = (widgetId === null || widgetId === void 0 ? void 0 : widgetId.getId()) || "";
            }
            else if (instanceKey === "global") {
                instance = "global";
                name = secondPart;
                //get the variable list from the current app
                const globVariable = currentApp.getVariableList().getItemByName(name);
                id = (globVariable === null || globVariable === void 0 ? void 0 : globVariable.getId()) || "";
            }
            else if (instanceKey === "screen") {
                instance = "screen";
                name = secondPart;
                // logic to get data from screen
                const screenParams = screenRef === null || screenRef === void 0 ? void 0 : screenRef.getScreenParams().getItemByName(name);
                id = (screenParams === null || screenParams === void 0 ? void 0 : screenParams.getId()) || "";
            }
            else {
                // Default to workflow
                instance = "workflow";
                name = instanceKey; // in workflow, first segment is name
                const workflow = currentApp
                    .getWorkflowMappingList()
                    .getItemByName(name);
                id = (workflow === null || workflow === void 0 ? void 0 : workflow.getId()) || "";
            }
            const key = `${instance}:${name}`;
            if (!seen.has(key)) {
                seen.add(key);
                references.push({ name, instance, id });
            }
        }
        let encodedDataMap = dataMap;
        // Step 2: Replace original references in the string with IDs
        for (const ref of references) {
            let pattern;
            let replacement;
            // Handle workflow references (no explicit "workflow" prefix in source)
            if (ref.instance === "workflow") {
                pattern = `$${ref.name}`; // e.g., $authworkflow
                replacement = `$${ref.id}`; // e.g., $a2801e09-85b6-4f2d-bbb6-45cc4493df34
            }
            else {
                pattern = `$${ref.instance}.${ref.name}`; //$form.username
                replacement = `$${ref.instance}.${ref.id}`; //$form.a2801e09-85b6-4f2d-bbb6-45cc4493df34
            }
            //dynamically building a regular expression to replace only exact references
            const regex = new RegExp(`${pattern.replace(/\$/g, "\\$")}\\b`, "g");
            //do the replacement
            encodedDataMap = encodedDataMap.replace(regex, replacement);
        }
        return { attribute: encodedAttribute, dataMap: encodedDataMap };
    }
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
    static decodeDataMapping(attribute, dataMap, handler, screenRef, self = false) {
        var _a, _b, _c;
        // If attribute is NOT a uuid and data map is not contains any uuid -> Already decoded -> Skip decoding
        if (this.isDataMappingDecoded(attribute, dataMap)) {
            return { attribute, dataMap };
        }
        let decodedAttribute = attribute;
        //decoding attribute of data mapping
        if (handler instanceof __1.ASScreen) {
            const screenParameter = handler.getScreenParams().getItemById(attribute);
            decodedAttribute = screenParameter.getName();
        }
        else if (handler instanceof __1.ASAppWorkflow) {
            const workflowInput = handler
                .getWorkflow()
                .getInputs()
                .find((input) => input.getId() === attribute);
            decodedAttribute = workflowInput.getName();
        }
        //handling screen's data mapping with widgets
        if (self) {
            const widget = screenRef === null || screenRef === void 0 ? void 0 : screenRef.getWidgetList().getItemById(attribute);
            decodedAttribute = widget.getName();
        }
        //this function handles only string cases, so if we receive any other value that string we are returning original value
        if (typeof dataMap !== "string")
            return { attribute: decodedAttribute, dataMap };
        // Match valid $-based references like $form.343434-434343-3234, $global.34234-3434-3434
        const matchingReferences = dataMap.match(/\$[a-zA-Z_]\w*\.[\w-]+|\$[\w-]{36}/g);
        //if we doesn't found any references returning original value
        if (!(matchingReferences === null || matchingReferences === void 0 ? void 0 : matchingReferences.length))
            return { attribute: decodedAttribute, dataMap };
        const references = [];
        const seen = new Set();
        const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
        // Step 1: Extract unique references and resolve names
        for (const ref of matchingReferences || []) {
            const parts = ref.split(".");
            const rawPrefix = parts[0]; // e.g., "$form" or "$authworkflow"
            const secondPart = (_c = (_b = (_a = parts[1]) === null || _a === void 0 ? void 0 : _a.match(/^([^\[\]]+)/)) === null || _b === void 0 ? void 0 : _b[1]) !== null && _c !== void 0 ? _c : ""; // e.g., "username"
            const instanceKey = rawPrefix.slice(1); // remove "$"
            let instance;
            let name = "";
            let id = "";
            // Handling each type separately
            if (instanceKey === "form") {
                instance = "form";
                id = secondPart;
                // get the widget from reference screen widget list
                const widgetId = screenRef === null || screenRef === void 0 ? void 0 : screenRef.getWidgetList().getItemById(id);
                name = (widgetId === null || widgetId === void 0 ? void 0 : widgetId.getName()) || "";
            }
            else if (instanceKey === "global") {
                instance = "global";
                id = secondPart;
                //get the variable list from the current app
                const globVariable = currentApp.getVariableList().getItemById(id);
                name = (globVariable === null || globVariable === void 0 ? void 0 : globVariable.getName()) || "";
            }
            else if (instanceKey === "screen") {
                instance = "screen";
                id = secondPart;
                const screenParams = screenRef === null || screenRef === void 0 ? void 0 : screenRef.getScreenParams().getItemById(id);
                name = (screenParams === null || screenParams === void 0 ? void 0 : screenParams.getName()) || "";
            }
            else {
                // Default to workflow
                instance = "workflow";
                id = instanceKey; // in workflow, first segment is name
                const workflow = currentApp.getWorkflowMappingList().getItemById(id);
                name = (workflow === null || workflow === void 0 ? void 0 : workflow.getName()) || "";
            }
            const key = `${instance}:${name}`;
            if (!seen.has(key)) {
                seen.add(key);
                references.push({ name, instance, id });
            }
        }
        let encodedDataMap = dataMap;
        // Step 2: Replace original references in the string with IDs
        for (const ref of references) {
            let pattern;
            let replacement;
            // Handle workflow references (no explicit "workflow" prefix in source)
            if (ref.instance === "workflow") {
                pattern = `$${ref.id}`; // e.g., $authworkflow
                replacement = `$${ref.name}`; // e.g., $a2801e09-85b6-4f2d-bbb6-45cc4493df34
            }
            else {
                pattern = `$${ref.instance}.${ref.id}`; //$form.username
                replacement = `$${ref.instance}.${ref.name}`; //$form.a2801e09-85b6-4f2d-bbb6-45cc4493df34
            }
            //dynamically building a regular expression to replace only exact references
            const regex = new RegExp(`${pattern.replace(/\$/g, "\\$")}\\b`, "g");
            //do the replacement
            encodedDataMap = encodedDataMap.replace(regex, replacement);
        }
        return { attribute: decodedAttribute, dataMap: encodedDataMap };
    }
    static extractDataMappingSources(dataMap, sourceId) {
        var _a;
        const matchingReferences = (_a = dataMap.match(/\$[a-zA-Z_]\w*\.[\w-]+|\$[\w-]{8}-[\w-]{4}-[\w-]{4}-[\w-]{4}-[\w-]{12}(?:\.[\w]+)+/g)) !== null && _a !== void 0 ? _a : [];
        const results = [];
        matchingReferences === null || matchingReferences === void 0 ? void 0 : matchingReferences.forEach((ref) => {
            const parts = ref.split(".");
            let obj = { source: "", factor: "", self: false };
            if (parts[0] === "$screen" || parts[0] === "$form") {
                obj = { source: sourceId, factor: parts[1], self: true };
            }
            else if (parts[0] === "$global") {
                obj = { source: parts[1], factor: "", self: false };
            }
            else if (parts[0].startsWith("$") && parts[0].length > 1) {
                // Handle $UUID.key or $UUID.key1.key2
                const uuid = parts[0].substring(1); // remove $
                const factor = parts[1]; // first key after UUID
                obj = { source: uuid, factor, self: false };
            }
            results.push(obj);
        });
        if ((matchingReferences === null || matchingReferences === void 0 ? void 0 : matchingReferences.length) === 0 && dataMap) {
            let obj = { source: "", factor: "", self: false };
            obj = {
                source: "",
                factor: dataMap,
                self: false,
            };
            results.push(obj);
        }
        return results;
    }
    static parsePointerSegments(pointerPath) {
        const cleanPointer = pointerPath.startsWith("/")
            ? pointerPath.substring(1)
            : pointerPath;
        const segments = cleanPointer.split("/");
        const variable = segments.shift() || "";
        const hasArrayIndex = segments.length > 0 && /^\d+$/.test(segments[0]);
        const remainingPath = segments.length > 0 ? "/" + segments.join("/") : undefined;
        return { variable, remainingPath, hasArrayIndex };
    }
    static removeArrayIndices(str) {
        return str ? str.replace(/\[[0-9]+\]/g, "") : "";
    }
    static hasArrayIndices(str) {
        return str ? /\[[0-9]+\]/.test(str) : false;
    }
    static hasArrayIndexInPointer(pointerPath) {
        return pointerPath
            ? pointerPath.split("/").some((segment) => /^\d+$/.test(segment))
            : false;
    }
    static stripRuntimeSyntax(variable) {
        // Remove JSON Pointer suffix (starting with #/)
        let base = variable.replace(/#\/.*$/, "");
        // Remove array indices anywhere, e.g. [0], [12]
        base = base.replace(/\[[0-9]+\]/g, "");
        // Optionally remove trailing dot properties to get only the root
        // e.g. characterList.fullname -> characterList
        base = base.replace(/\..*$/, "");
        return base;
    }
}
exports.ASUtils = ASUtils;
ASUtils.SPECIAL_CHAR_PATTERN = /[!@#$%^&*(),.?":{}|<>]/;
ASUtils.SPECIAL_CHAR_WITH_SPACE_PATTERN = /[^\w-]/;
ASUtils.SCHEMA_PATTERN = /([^/]+)$/;
ASUtils.sanitizeString = (input) => {
    return input
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\"')
        .replace(/\n/g, "\\n")
        .replace(/\r/g, "\\r");
};
ASUtils.toCamelCase = (str) => {
    return str
        .replace(/[^a-zA-Z0-9 ]/g, "") // Remove special characters
        .split(" ") // Split words
        .map((word, index) => index === 0
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join("");
};
ASUtils.splitStepOutputInfo = (input) => {
    // Regex to split the input into three parts
    const regex = /^([^.#]*)\.([^.#]*)\.?(.*)$/;
    const match = input.match(regex);
    if (!match) {
        return null; // Return null if input doesn't match the expected pattern
    }
    const [_, part1, part2, remaining] = match;
    // Handle the remaining part
    // - Remove the leading '#' if it exists
    // - Replace '/' with '.'
    // - Ensure no leading '.' in the transformed string
    let transformedRemaining = remaining.replace(/^#/, "").replace(/\//g, ".");
    if (transformedRemaining.startsWith(".")) {
        transformedRemaining = transformedRemaining.slice(1);
    }
    // Determine the type based on the presence of `#` or `/` in the original remaining part
    const type = remaining.includes("#") || remaining.includes("/")
        ? "jsonPointer"
        : "dotNotation";
    return {
        type,
        values: [part1, part2, transformedRemaining],
    };
};
ASUtils.convertYamlToJson = (yamlContent) => {
    try {
        const jsonData = yaml_1.default.parse(yamlContent);
        return jsonData;
    }
    catch (error) {
        console.error("Error: Failed to parse YAML content.", error);
        throw error;
    }
};
ASUtils.convertJsonToYaml = (jsonContent) => {
    try {
        const yamlData = yaml_1.default.stringify(jsonContent);
        return yamlData;
    }
    catch (error) {
        console.log("Error: Failed to parse JSON content", error);
        throw error;
    }
};
ASUtils.generateSortString = (options) => {
    if (!options.sort || Object.keys(options.sort).length === 0)
        return "";
    return Object.entries(options.sort)
        .map(([key, value]) => (value === "DESC" ? `-${key}` : key))
        .join(", ");
};
ASUtils.isValidPng = (file) => {
    const isMimeTypeCorrect = file.type === "image/png";
    const isExtensionCorrect = file.name.toLowerCase().endsWith(".png");
    return isMimeTypeCorrect && isExtensionCorrect;
};
ASUtils.extractMappingValue = (input) => {
    if (typeof input === "string") {
        return input;
    }
    else if (input && typeof input.value === "string") {
        return input.value;
    }
    return "";
};
