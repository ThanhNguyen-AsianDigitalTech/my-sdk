import { ASWidgetList, ASWidget } from "./";
import { ERROR_MESSAGES } from "./error-handler/ErrorConstants";

export class ASObjectList<T> {
  private objectList: T[] = [];
  private currentIndex: number = 0;

  // Type guard to check if an item has 'id' and 'name' properties
  private hasIdAndNameProperty(
    item: any
  ): item is { id: string; name: string } {
    return (
      (item && typeof item.id === "string") || typeof item.name === "string"
    );
  }

  private hasProperties(item: any, properties: (keyof T)[]): item is T {
    return properties.every((prop) => prop in item);
  }

  protected setItem(item: T[]) {
    this.objectList = item;
  }

  protected getItems(): T[] {
    return this.objectList;
  }

  public addItem(item: T): T {
    this.objectList.push(item);

    return item;
  }

  public getItemByName(name: string): T | undefined {
    if (this instanceof ASWidgetList) {
      if (this.isWidgetStructure(this.objectList[0])) {
        return this.findWidgetByNameOrIdInTree(name) as unknown as T;
      }
    }
    return this.objectList.find(
      (item) => this.hasIdAndNameProperty(item) && item.name === name
    );
  }

  public getItemById(id: string): T | undefined {
    if (this instanceof ASWidgetList) {
      if (this.isWidgetStructure(this.objectList[0])) {
        return this.findWidgetByNameOrIdInTree(id) as unknown as T;
      }
    }

    return this.objectList.find(
      (item) => this.hasIdAndNameProperty(item) && item.id === id
    );
  }

  public deleteItemById(id: string): void {
    const index = this.objectList.findIndex(
      (item) => this.hasIdAndNameProperty(item) && item.id === id
    );

    if (index === -1) {
      throw new Error(ERROR_MESSAGES.DELETE_ID_INCORRECT.replace("${id}", id));
    }

    this.objectList.splice(index, 1);
  }

  public deleteItemByName(name: string): void {
    if (this.objectList.length > 0) {
      if (this.hasIdAndNameProperty(this.objectList[0])) {
        const matchingItems = this.objectList.filter(
          (item) => this.hasIdAndNameProperty(item) && item.name === name
        );

        if (matchingItems.length === 0) {
          throw new Error(
            ERROR_MESSAGES.DELETE_NAME_INCORRECT.replace("${name}", name)
          );
        }

        if (matchingItems.length > 1) {
          throw new Error(
            ERROR_MESSAGES.DELETE_MULTIPLE_NAME_CONFLICT.replace(
              "${name}",
              name
            )
          );
        }

        // Find index of the single matching item and delete
        const index = this.objectList.findIndex(
          (item) => this.hasIdAndNameProperty(item) && item.name === name
        );

        if (index !== -1) {
          this.objectList.splice(index, 1);
        }
      } else {
        const index = this.objectList.findIndex(
          (item) => item === (name as unknown as T)
        );

        if (index === -1) {
          throw new Error(
            ERROR_MESSAGES.DELETE_NAME_INCORRECT.replace("${name}", name)
          );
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

  public deleteItemByFilter(
    // eslint-disable-next-line no-unused-vars
    filterFn: (item: T, index: number) => boolean,
    throwOnNotFound: boolean = true
  ): T | undefined {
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
  public deleteItemByIndex(
    index: number,
    throwOnInvalidIndex: boolean = true
  ): T | undefined {
    if (index < 0 || index >= this.objectList.length) {
      if (throwOnInvalidIndex) {
        throw new Error(
          `Invalid index: ${index}. Must be between 0 and ${
            this.objectList.length - 1
          }.`
        );
      }
      return undefined;
    }
    const [deletedItem] = this.objectList.splice(index, 1);
    return deletedItem;
  }

  public getLength(): number {
    return this.objectList.length;
  }

  public isItemExist(idOrName: string): boolean {
    if (this instanceof ASWidgetList) {
      if (this.isWidgetStructure(this.objectList[0])) {
        const widget = this.findWidgetByNameOrIdInTree(
          idOrName
        ) as unknown as T;
        return widget ? true : false;
      }
    }

    return this.objectList.some(
      (item) =>
        this.hasIdAndNameProperty(item) &&
        (item.id === idOrName || item.name === idOrName)
    );
  }

  public clear(): void {
    this.objectList = [];
  }

  private findWidgetByNameOrIdInTree(identifier: string): ASWidget | undefined {
    const searchWidget = (widget: ASWidget): ASWidget | undefined => {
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
  private isWidgetStructure(item: any): item is ASWidget {
    return (
      item &&
      typeof item === "object" &&
      "name" in item &&
      "id" in item &&
      "widgets" in item
    );
  }

  //Iterator
  [Symbol.iterator](): Iterator<T> {
    let index = 0;
    const items = this.objectList;

    return {
      next(): IteratorResult<T> {
        if (index < items.length) {
          return { value: items[index++], done: false };
        } else {
          return { value: undefined, done: true };
        }
      },
    };
  }

  public next(): IteratorResult<T> {
    if (this.currentIndex < this.objectList.length) {
      // Return the current item and increment the index
      return { value: this.objectList[this.currentIndex++], done: false };
    } else {
      // No more items to return
      this.currentIndex = 0; // Reset if needed, depends on the use case
      return { value: undefined, done: true };
    }
  }

  public relocateItem(idOrName: string, targetIndex: number): void {
    if (targetIndex < 0 || targetIndex >= this.objectList.length) {
      throw new Error(
        `Invalid target index: ${targetIndex}. Must be between 0 and ${
          this.objectList.length - 1
        }.`
      );
    }

    // Try to find by id or name if applicable
    let currentIndex = -1;

    if (this.hasIdAndNameProperty(this.objectList[0])) {
      currentIndex = this.objectList.findIndex(
        (item) =>
          this.hasIdAndNameProperty(item) &&
          (item.id === idOrName || item.name === idOrName)
      );
    }

    // If not found, fallback to direct value comparison (useful for string arrays)
    if (currentIndex === -1) {
      currentIndex = this.objectList.findIndex(
        (item) => item === (idOrName as unknown as T)
      );
    }

    if (currentIndex === -1) {
      throw new Error(`Item '${idOrName}' not found in the list.`);
    }

    const [item] = this.objectList.splice(currentIndex, 1);
    this.objectList.splice(targetIndex, 0, item);
  }
}
