// Extend the Array interface with the isEmptyArray method
declare global {
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  interface Array<T> {
    isEmpty(): boolean;
  }
}

// Add the implementation to Array.prototype
Array.prototype.isEmpty = function (): boolean {
  return this.length === 0;
};

// Export an empty object to make sure the file is treated as an external module
export {};
