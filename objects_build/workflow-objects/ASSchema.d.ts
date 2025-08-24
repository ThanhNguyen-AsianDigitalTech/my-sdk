export declare class ASSchema {
    private name;
    private type;
    private required;
    private value;
    private items;
    setName: (name: string) => void;
    getName: () => string;
    setType: (type: string) => void;
    getType: () => string;
    setRequired: (required: boolean) => void;
    getRequired: () => boolean;
    setValue: (value: string) => void;
    getValue: () => string;
}
