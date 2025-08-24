export declare class ASObjectList<T> {
    private objectList;
    private currentIndex;
    private hasIdAndNameProperty;
    private hasProperties;
    protected setItem(item: T[]): void;
    protected getItems(): T[];
    addItem(item: T): T;
    getItemByName(name: string): T | undefined;
    getItemById(id: string): T | undefined;
    deleteItemById(id: string): void;
    deleteItemByName(name: string): void;
    /**
     * Delete a single item using a custom filter function
     * @param filterFn Function that returns true for the item to delete
     * @param throwOnNotFound Whether to throw error if no item found (default: true)
     * @returns The deleted item or undefined if not found and throwOnNotFound is false
     */
    deleteItemByFilter(filterFn: (item: T, index: number) => boolean, throwOnNotFound?: boolean): T | undefined;
    /**
     * Delete an item at a specific index
     * @param index The index of the item to delete
     * @param throwOnInvalidIndex Whether to throw error if index is invalid (default: true)
     * @returns The deleted item or undefined if index is invalid and throwOnInvalidIndex is false
     */
    deleteItemByIndex(index: number, throwOnInvalidIndex?: boolean): T | undefined;
    getLength(): number;
    isItemExist(idOrName: string): boolean;
    clear(): void;
    private findWidgetByNameOrIdInTree;
    private isWidgetStructure;
    [Symbol.iterator](): Iterator<T>;
    next(): IteratorResult<T>;
    relocateItem(idOrName: string, targetIndex: number): void;
}
