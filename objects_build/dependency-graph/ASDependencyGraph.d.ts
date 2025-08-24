import { ASConfigObject } from "../ASConfigObject";
import { ASEvent } from "../ASEvent";
import { ASExpression } from "../ASExpression";
import { ASObjectList } from "../ASObjectList";
import { ASWidget } from "../ASWidget";
import { ASProperty } from "../ASProperty";
type ASDependencyNodeType = "BRANCH" | "VARIABLE" | "WORKFLOW" | "SCREEN";
type ASDependencyConnectionType = "event" | "expression" | "widget" | string;
type ASDependencyLinkType = "direct" | "reference";
export declare class ASDependencyLinkUtils {
    static isSameLink(a: ASDependencyIncomingLink | ASDependencyOutgoingLink, b: ASDependencyIncomingLink | ASDependencyOutgoingLink): boolean;
    private static deepEqual;
}
export declare class ASDependencyNode {
    private id;
    private type;
    private incoming;
    private outgoing;
    constructor(data: any);
    getId(): string;
    setId(value: string): void;
    getType(): ASDependencyNodeType;
    setType(value: ASDependencyNodeType): void;
    getIncoming(): ASDependencyIncomingLink[];
    setIncoming(value: ASDependencyIncomingLink[]): void;
    getOutgoing(): ASDependencyOutgoingLink[];
    setOutgoing(value: ASDependencyOutgoingLink[]): void;
}
export declare class ASDependencyIncomingLink {
    private source;
    private type;
    private connection;
    private dataMapping;
    private widget;
    constructor(data: any);
    toJSON(): {
        source: string;
        type: ASDependencyLinkType;
        connection: ASDependencyConnection;
        widget: string;
        dataMapping: ASDependencyDataMapping[];
    };
    getWidget(): string;
    setWidget(value: string): void;
    getSource(): string;
    setSource(value: string): void;
    getType(): ASDependencyLinkType;
    setType(value: ASDependencyLinkType): void;
    getConnection(): ASDependencyConnection;
    setConnection(value: ASDependencyConnection): void;
    getDataMapping(): ASDependencyDataMapping[];
    setDataMapping(value: ASDependencyDataMapping[]): void;
    addDataMapping(key: string, source: string, factor: string): void;
    delete(): void;
    removeDataMapping(index: number): void;
}
export declare class ASDependencyOutgoingLink {
    private target;
    private type;
    private connection;
    private widget;
    private dataMapping;
    constructor(data: any);
    toJSON(): {
        target: string;
        type: ASDependencyLinkType;
        connection: ASDependencyConnection;
        widget: string;
        dataMapping: ASDependencyDataMapping[];
    };
    delete(): void;
    getTarget(): string;
    setTarget(value: string): void;
    getType(): ASDependencyLinkType;
    setType(value: ASDependencyLinkType): void;
    getConnection(): ASDependencyConnection;
    setConnection(value: ASDependencyConnection): void;
    getWidget(): string;
    setWidget(value: string): void;
    getDataMapping(): ASDependencyDataMapping[];
    setDataMapping(value: ASDependencyDataMapping[]): void;
    addDataMapping(key: string, source: string, factor: string): void;
    removeDataMapping(index: number): void;
}
export declare class ASDependencyConnection {
    private id;
    private type;
    private dataSource;
    private meta;
    constructor(data: any);
    getId(): string;
    setId(value: string): void;
    getType(): ASDependencyConnectionType;
    setType(value: ASDependencyConnectionType): void;
    getDataSource(): ASDependencyDataSource[];
    setDataSource(value: any[]): void;
    getMeta(): ASConfigObject;
    setMeta(value: ASConfigObject): void;
}
export declare class ASDependencyDataSource {
    private source;
    private factor;
    constructor(data: any);
    getSource(): string;
    setSource(value: string): void;
    getFactor(): string;
    setFactor(value: string): void;
}
export declare class ASDependencyDataMapping {
    private key;
    private source;
    private factor;
    constructor(data: any);
    getKey(): string;
    setKey(value: string): void;
    getSource(): string;
    setSource(value: string): void;
    getFactor(): string;
    setFactor(value: string): void;
}
export declare class ASDependencyGraph extends ASObjectList<ASDependencyNode> {
    addDependencyNode(node: ASDependencyNode): void;
    addPropertyReference(source: string, connection: ASProperty, type: ASDependencyLinkType): void;
    addEventReference(source: string, connection: ASEvent, type: ASDependencyLinkType): void;
    addExpressionReference(source: string, connection: ASExpression, type: "statement" | "value"): void;
    removeDependencyNode(id: string): void;
    addDataMappingReferences(nodeId: string, key: string, dataMap: string, connection: ASEvent | ASExpression | ASWidget, type: ASDependencyConnectionType): void;
    removeDataMappingReferences(nodeId: string, key: string, dataMap: string, connection: ASEvent | ASExpression | ASWidget, connectionType: "event" | "expression" | "widget"): void;
    removeEventConnectionNode(event: ASEvent): void;
    removeExpressionConnectionNode(expression: ASExpression, type?: "default" | "statement" | "value", removeDataMapping?: boolean): void;
    removePropertyConnectionNode(property: ASProperty): void;
    checkNodeDeletable(id: string): {
        canDelete: boolean;
        dependencies?: undefined;
        contexts?: undefined;
    } | {
        canDelete: boolean;
        dependencies: ASDependencyIncomingLink[];
        contexts: string[];
    };
}
export {};
