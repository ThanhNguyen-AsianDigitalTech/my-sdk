"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASObjectList = void 0;
const _1 = require("./");
const ErrorConstants_1 = require("./error-handler/ErrorConstants");
class ASObjectList {
    constructor() {
        this.objectList = [];
        this.currentIndex = 0;
    }
    // Type guard to check if an item has 'id' and 'name' properties
    hasIdAndNameProperty(item) {
        return ((item && typeof item.id === "string") || typeof item.name === "string");
    }
    hasProperties(item, properties) {
        return properties.every((prop) => prop in item);
    }
    setItem(item) {
        this.objectList = item;
    }
    getItems() {
        return this.objectList;
    }
    addItem(item) {
        this.objectList.push(item);
        return item;
    }
    getItemByName(name) {
        if (this instanceof _1.ASWidgetList) {
            if (this.isWidgetStructure(this.objectList[0])) {
                return this.findWidgetByNameOrIdInTree(name);
            }
        }
        return this.objectList.find((item) => this.hasIdAndNameProperty(item) && item.name === name);
    }
    getItemById(id) {
        if (this instanceof _1.ASWidgetList) {
            if (this.isWidgetStructure(this.objectList[0])) {
                return this.findWidgetByNameOrIdInTree(id);
            }
        }
        return this.objectList.find((item) => this.hasIdAndNameProperty(item) && item.id === id);
    }
    deleteItemById(id) {
        const index = this.objectList.findIndex((item) => this.hasIdAndNameProperty(item) && item.id === id);
        if (index === -1) {
            throw new Error(ErrorConstants_1.ERROR_MESSAGES.DELETE_ID_INCORRECT.replace("${id}", id));
        }
        this.objectList.splice(index, 1);
    }
    deleteItemByName(name) {
        if (this.objectList.length > 0) {
            if (this.hasIdAndNameProperty(this.objectList[0])) {
                const matchingItems = this.objectList.filter((item) => this.hasIdAndNameProperty(item) && item.name === name);
                if (matchingItems.length === 0) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.DELETE_NAME_INCORRECT.replace("${name}", name));
                }
                if (matchingItems.length > 1) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.DELETE_MULTIPLE_NAME_CONFLICT.replace("${name}", name));
                }
                // Find index of the single matching item and delete
                const index = this.objectList.findIndex((item) => this.hasIdAndNameProperty(item) && item.name === name);
                if (index !== -1) {
                    this.objectList.splice(index, 1);
                }
            }
            else {
                const index = this.objectList.findIndex((item) => item === name);
                if (index === -1) {
                    throw new Error(ErrorConstants_1.ERROR_MESSAGES.DELETE_NAME_INCORRECT.replace("${name}", name));
                }
                if (index !== -1) {
                    this.objectList.splice(index, 1);
                }
            }
        }
    }
    /**
     * Delete a single item using a custom filter function
     * @param filterFn Function that returns true for the item to delete
     * @param throwOnNotFound Whether to throw error if no item found (default: true)
     * @returns The deleted item or undefined if not found and throwOnNotFound is false
     */
    deleteItemByFilter(
    // eslint-disable-next-line no-unused-vars
    filterFn, throwOnNotFound = true) {
        const index = this.objectList.findIndex((item, idx) => filterFn(item, idx));
        if (index === -1) {
            if (throwOnNotFound) {
                throw new Error("No item found matching the provided filter criteria");
            }
            return undefined;
        }
        const [deletedItem] = this.objectList.splice(index, 1);
        return deletedItem;
    }
    /**
     * Delete an item at a specific index
     * @param index The index of the item to delete
     * @param throwOnInvalidIndex Whether to throw error if index is invalid (default: true)
     * @returns The deleted item or undefined if index is invalid and throwOnInvalidIndex is false
     */
    deleteItemByIndex(index, throwOnInvalidIndex = true) {
        if (index < 0 || index >= this.objectList.length) {
            if (throwOnInvalidIndex) {
                throw new Error(`Invalid index: ${index}. Must be between 0 and ${this.objectList.length - 1}.`);
            }
            return undefined;
        }
        const [deletedItem] = this.objectList.splice(index, 1);
        return deletedItem;
    }
    getLength() {
        return this.objectList.length;
    }
    isItemExist(idOrName) {
        if (this instanceof _1.ASWidgetList) {
            if (this.isWidgetStructure(this.objectList[0])) {
                const widget = this.findWidgetByNameOrIdInTree(idOrName);
                return widget ? true : false;
            }
        }
        return this.objectList.some((item) => this.hasIdAndNameProperty(item) &&
            (item.id === idOrName || item.name === idOrName));
    }
    clear() {
        this.objectList = [];
    }
    findWidgetByNameOrIdInTree(identifier) {
        const searchWidget = (widget) => {
            // Base case: if the widget has the matching name or id, return it
            if (widget.getName() === identifier || widget.getId() === identifier) {
                return widget;
            }
            // If the widget has children, search recursively
            if (widget.getWidgets()) {
                for (const childWidget of widget.getWidgets()) {
                    const foundWidget = searchWidget(childWidget);
                    if (foundWidget) {
                        return foundWidget;
                    }
                }
            }
            // If not found, return undefined
            return undefined;
        };
        // Start searching from the root widgets
        for (const rootWidget of this.objectList) {
            if (this.isWidgetStructure(rootWidget)) {
                const foundWidget = searchWidget(rootWidget);
                if (foundWidget) {
                    return foundWidget;
                }
            }
        }
        return undefined;
    }
    // Runtime check if an item has the structure of ASWidget
    isWidgetStructure(item) {
        return (item &&
            typeof item === "object" &&
            "name" in item &&
            "id" in item &&
            "widgets" in item);
    }
    //Iterator
    [Symbol.iterator]() {
        let index = 0;
        const items = this.objectList;
        return {
            next() {
                if (index < items.length) {
                    return { value: items[index++], done: false };
                }
                else {
                    return { value: undefined, done: true };
                }
            },
        };
    }
    next() {
        if (this.currentIndex < this.objectList.length) {
            // Return the current item and increment the index
            return { value: this.objectList[this.currentIndex++], done: false };
        }
        else {
            // No more items to return
            this.currentIndex = 0; // Reset if needed, depends on the use case
            return { value: undefined, done: true };
        }
    }
    relocateItem(idOrName, targetIndex) {
        if (targetIndex < 0 || targetIndex >= this.objectList.length) {
            throw new Error(`Invalid target index: ${targetIndex}. Must be between 0 and ${this.objectList.length - 1}.`);
        }
        // Try to find by id or name if applicable
        let currentIndex = -1;
        if (this.hasIdAndNameProperty(this.objectList[0])) {
            currentIndex = this.objectList.findIndex((item) => this.hasIdAndNameProperty(item) &&
                (item.id === idOrName || item.name === idOrName));
        }
        // If not found, fallback to direct value comparison (useful for string arrays)
        if (currentIndex === -1) {
            currentIndex = this.objectList.findIndex((item) => item === idOrName);
        }
        if (currentIndex === -1) {
            throw new Error(`Item '${idOrName}' not found in the list.`);
        }
        const [item] = this.objectList.splice(currentIndex, 1);
        this.objectList.splice(targetIndex, 0, item);
    }
}
exports.ASObjectList = ASObjectList;
