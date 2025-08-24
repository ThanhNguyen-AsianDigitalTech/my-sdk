export declare class ASEnvironment {
    private id;
    private environmentType;
    private attribute;
    private value;
    setId: (id: string) => void;
    getId: () => string;
    setEnvironmentType: (environment: string) => void;
    getEnvironmentType: () => string;
    setAttribute: (attribute: string) => void;
    getAttribute: () => string;
    setValue: (value: string) => void;
    getValue: () => string;
}
