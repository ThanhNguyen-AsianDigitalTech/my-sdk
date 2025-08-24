import { ASConfigObject } from "../ASConfigObject";
import { ASEvent } from "../ASEvent";
import { ASUtils } from "../main/ASUtils";
import { ASExpression } from "../ASExpression";
import { ASObjectList } from "../ASObjectList";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { ASWidget } from "../ASWidget";
import { ASProperty } from "../ASProperty";

type ASDependencyNodeType = "BRANCH" | "VARIABLE" | "WORKFLOW" | "SCREEN";
type ASDependencyConnectionType = "event" | "expression" | "widget" | string;
type ASDependencyLinkType = "direct" | "reference";

export class ASDependencyLinkUtils {
  public static isSameLink(
    a: ASDependencyIncomingLink | ASDependencyOutgoingLink,
    b: ASDependencyIncomingLink | ASDependencyOutgoingLink
  ): boolean {
    return ASDependencyLinkUtils.deepEqual(a.toJSON(), b.toJSON());
  }

  private static deepEqual(obj1: any, obj2: any): boolean {
    if (obj1 === obj2) return true;
    if (
      typeof obj1 !== "object" ||
      typeof obj2 !== "object" ||
      obj1 === null ||
      obj2 === null
    ) {
      return false;
    }

    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    if (keys1.length !== keys2.length) return false;

    for (const key of keys1) {
      if (!keys2.includes(key)) return false;
      if (!ASDependencyLinkUtils.deepEqual(obj1[key], obj2[key])) return false;
    }

    return true;
  }
}

export class ASDependencyNode {
  private id: string;
  private type: ASDependencyNodeType;
  private incoming: ASDependencyIncomingLink[] = [];
  private outgoing: ASDependencyOutgoingLink[] = [];

  constructor(data: any) {
    this.id = data.id;
    this.type = data.type;
    this.incoming = (data.incoming || []).map(
      (item: any) => new ASDependencyIncomingLink(item)
    );
    this.outgoing = (data.outgoing || []).map(
      (item: any) => new ASDependencyOutgoingLink(item)
    );
  }

  public getId(): string {
    return this.id;
  }

  public setId(value: string): void {
    this.id = value;
  }

  public getType(): ASDependencyNodeType {
    return this.type;
  }

  public setType(value: ASDependencyNodeType): void {
    this.type = value;
  }

  public getIncoming(): ASDependencyIncomingLink[] {
    return this.incoming;
  }

  public setIncoming(value: ASDependencyIncomingLink[]): void {
    this.incoming = value;
  }

  public getOutgoing(): ASDependencyOutgoingLink[] {
    return this.outgoing;
  }

  public setOutgoing(value: ASDependencyOutgoingLink[]): void {
    this.outgoing = value;
  }
}

export class ASDependencyIncomingLink {
  private source: string;
  private type: ASDependencyLinkType;
  private connection: ASDependencyConnection;
  private dataMapping: ASDependencyDataMapping[];
  private widget: string;

  constructor(data: any) {
    this.source = data.source;
    this.type = data.type;
    this.connection = new ASDependencyConnection(data.connection);
    this.dataMapping = (data.dataMapping || []).map(
      (item: any) => new ASDependencyDataMapping(item)
    );
    this.widget = data.widget;
  }

  public toJSON() {
    return {
      source: this.source,
      type: this.type,
      connection: this.connection,
      widget: this.widget,
      dataMapping: this.dataMapping,
    };
  }

  public getWidget(): string {
    return this.widget;
  }

  public setWidget(value: string): void {
    this.widget = value;
  }

  public getSource(): string {
    return this.source;
  }

  public setSource(value: string): void {
    this.source = value;
  }

  public getType(): ASDependencyLinkType {
    return this.type;
  }

  public setType(value: ASDependencyLinkType): void {
    this.type = value;
  }

  public getConnection(): ASDependencyConnection {
    return this.connection;
  }

  public setConnection(value: ASDependencyConnection): void {
    this.connection = value;
  }

  public getDataMapping(): ASDependencyDataMapping[] {
    return this.dataMapping;
  }

  public setDataMapping(value: ASDependencyDataMapping[]): void {
    this.dataMapping = value;
  }

  public addDataMapping(key: string, source: string, factor: string) {
    const dataMappingInstance = new ASDependencyDataMapping({
      key,
      source,
      factor,
    });
    this.dataMapping.push(dataMappingInstance);
  }

  public delete() {
    if (this.connection.getType() === "event") {
      // For event we need to delete the coresponding event
    }

    if (this.connection.getType() === "expression") {
      // For event we need to delete
    }
  }

  removeDataMapping(index: number): void {
    this.dataMapping.splice(index, 1);
  }
}

export class ASDependencyOutgoingLink {
  private target: string;
  private type: ASDependencyLinkType;
  private connection: ASDependencyConnection;
  private widget: string;
  private dataMapping: ASDependencyDataMapping[];

  constructor(data: any) {
    this.target = data.target;
    this.type = data.type;
    this.connection = new ASDependencyConnection(data.connection);
    this.widget = data.widget;
    this.dataMapping = (data.dataMapping || []).map(
      (item: any) => new ASDependencyDataMapping(item)
    );
  }

  public toJSON() {
    return {
      target: this.target,
      type: this.type,
      connection: this.connection,
      widget: this.widget,
      dataMapping: this.dataMapping,
    };
  }

  public delete(): void {}

  public getTarget(): string {
    return this.target;
  }

  public setTarget(value: string): void {
    this.target = value;
  }

  public getType(): ASDependencyLinkType {
    return this.type;
  }

  public setType(value: ASDependencyLinkType): void {
    this.type = value;
  }

  public getConnection(): ASDependencyConnection {
    return this.connection;
  }

  public setConnection(value: ASDependencyConnection): void {
    this.connection = value;
  }

  public getWidget(): string {
    return this.widget;
  }

  public setWidget(value: string): void {
    this.widget = value;
  }

  public getDataMapping(): ASDependencyDataMapping[] {
    return this.dataMapping;
  }

  public setDataMapping(value: ASDependencyDataMapping[]): void {
    this.dataMapping = value;
  }

  public addDataMapping(key: string, source: string, factor: string) {
    const dataMappingInstance = new ASDependencyDataMapping({
      key,
      source,
      factor,
    });
    this.dataMapping.push(dataMappingInstance);
  }

  public removeDataMapping(index: number): void {
    this.dataMapping.splice(index, 1);
  }
}

export class ASDependencyConnection {
  private id: string;
  private type: ASDependencyConnectionType;
  private dataSource: ASDependencyDataSource[];
  private meta: ASConfigObject;

  constructor(data: any) {
    this.id = data.id;
    this.type = data.type;
    this.dataSource = data.dataSource || [];
    this.meta = data.meta || {};
  }

  public getId(): string {
    return this.id;
  }

  public setId(value: string): void {
    this.id = value;
  }

  public getType(): ASDependencyConnectionType {
    return this.type;
  }

  public setType(value: ASDependencyConnectionType): void {
    this.type = value;
  }

  public getDataSource(): ASDependencyDataSource[] {
    return this.dataSource || [];
  }

  public setDataSource(value: any[]): void {
    this.dataSource = value;
  }

  public getMeta() {
    return this.meta;
  }

  public setMeta(value: ASConfigObject): void {
    this.meta = value;
  }
}

export class ASDependencyDataSource {
  private source: string;
  private factor: string;

  constructor(data: any) {
    this.source = data.source;
    this.factor = data.factor;
  }

  public getSource(): string {
    return this.source;
  }

  public setSource(value: string): void {
    this.source = value;
  }

  public getFactor(): string {
    return this.factor;
  }

  public setFactor(value: string): void {
    this.factor = value;
  }
}

export class ASDependencyDataMapping {
  private key: string;
  private source: string;
  private factor: string;

  constructor(data: any) {
    this.key = data.key;
    this.source = data.source;
    this.factor = data.factor;
  }

  public getKey(): string {
    return this.key;
  }

  public setKey(value: string): void {
    this.key = value;
  }

  public getSource(): string {
    return this.source;
  }

  public setSource(value: string): void {
    this.source = value;
  }

  public getFactor(): string {
    return this.factor;
  }

  public setFactor(value: string): void {
    this.factor = value;
  }
}

export class ASDependencyGraph extends ASObjectList<ASDependencyNode> {
  public addDependencyNode(node: ASDependencyNode) {
    const isItemExist = this.isItemExist(node.getId());
    if (!isItemExist) this.addItem(node);
  }

  public addPropertyReference(
    source: string,
    connection: ASProperty,
    type: ASDependencyLinkType
  ) {
    const sourceNode = this.getItemById(source);
    // Create outgoing node from the source
    if (sourceNode) {
      const widget = connection.getParentRef().getId();
      const connectionNode = new ASDependencyConnection({
        id: widget,
        type: "widget",
        meta: {
          property: connection.getId(),
        },
      });
      if (connection.getValue(false) && connection.getValue(false).value) {
        const propertyValue = connection.getValue(false).value;
        if (typeof propertyValue === "string") {
          const propertyTargets = ASUtils.parseDependenciesId(propertyValue);
          propertyTargets?.forEach((target) => {
            const outgoingLink = new ASDependencyOutgoingLink({
              type,
              target: target,
              connection: connectionNode,
            });
            if (
              !sourceNode
                .getOutgoing()
                .some((link) =>
                  ASDependencyLinkUtils.isSameLink(link, outgoingLink)
                )
            ) {
              sourceNode.getOutgoing().push(outgoingLink);
            }

            // Create incoming node for the destination
            const destinationNode = this.getItemById(target);
            if (destinationNode) {
              const incomingLink = new ASDependencyIncomingLink({
                source,
                type,
                connection: connectionNode,
              });
              if (
                !destinationNode
                  .getIncoming()
                  .some((link) =>
                    ASDependencyLinkUtils.isSameLink(link, incomingLink)
                  )
              ) {
                destinationNode.getIncoming().push(incomingLink);
              }
            }
          });
        }
      }
    }
  }

  public addEventReference(
    source: string,
    connection: ASEvent,
    type: ASDependencyLinkType
  ) {
    const sourceNode = this.getItemById(source);
    // Create outgoing node from the source
    if (sourceNode) {
      const widget = connection.getParentRef().getId();
      const connectionNode = new ASDependencyConnection({
        id: connection.getId(),
        type: "event",
      });
      const connectionIsWidget = connection.getParentRefType() === "WIDGET";
      const outgoingLink = new ASDependencyOutgoingLink({
        type,
        target: connection.getEventHandlerId(),
        connection: connectionNode,
        ...(connectionIsWidget && {
          widget,
        }),
      });
      if (
        !sourceNode
          .getOutgoing()
          .some((link) => ASDependencyLinkUtils.isSameLink(link, outgoingLink))
      ) {
        sourceNode.getOutgoing().push(outgoingLink);
      }

      // Create incoming node for the destination
      const destinationNode = this.getItemById(connection.getEventHandlerId());
      if (destinationNode) {
        const incomingLink = new ASDependencyIncomingLink({
          source,
          type,
          connection: connectionNode,
          ...(connectionIsWidget && {
            widget,
          }),
        });
        if (
          !destinationNode
            .getIncoming()
            .some((link) =>
              ASDependencyLinkUtils.isSameLink(link, incomingLink)
            )
        ) {
          destinationNode.getIncoming().push(incomingLink);
        }
      }
    }
  }

  public addExpressionReference(
    source: string,
    connection: ASExpression,
    type: "statement" | "value"
  ) {
    const sourceNode = this.getItemById(source);
    // Create outgoing node from the source
    if (sourceNode) {
      // Handle expression connection type
      const dataSource = (
        ASUtils.extractDataSourceProperties(
          connection.getStatement(false) ?? ""
        ) ?? []
      ).map(
        (dataSrcString) =>
          new ASDependencyDataSource({
            source: dataSrcString.source,
            factor: dataSrcString.factor,
          })
      );
      const connectionNode = new ASDependencyConnection({
        id: connection.getId(),
        type: "expression",
        dataSource,
      });

      if (type === "statement") {
        const dataMapping =
          sourceNode
            .getOutgoing()
            .find(
              (outgoing) =>
                outgoing.getConnection().getId() === connection.getId()
            )
            ?.getDataMapping() ?? [];
        dataSource.forEach((dataSource) => {
          const dataSrcNode = this.getItemById(dataSource.getSource());
          const incomingLink = new ASDependencyIncomingLink({
            source,
            type: "reference",
            connection: connectionNode,
            dataMapping,
          });
          if (
            !dataSrcNode
              ?.getIncoming()
              .some((link) =>
                ASDependencyLinkUtils.isSameLink(link, incomingLink)
              )
          ) {
            dataSrcNode?.getIncoming().push(incomingLink);
          }
        });

        if (connection.getAction()) {
          // Update dataSource for outgoing of the current source node
          sourceNode.setOutgoing(
            sourceNode.getOutgoing().map((outgoing) => {
              if (
                outgoing.getType() === "direct" &&
                outgoing.getTarget() ===
                  connection.getAction().getActionHandlerId() &&
                outgoing.getConnection().getId() === connection.getId()
              ) {
                outgoing.setConnection(connectionNode);
              }
              return outgoing;
            })
          );
          // Update dataSource for incoming of the handler node
          const destinationNode = this.getItemById(
            connection.getAction().getActionHandlerId()
          );
          if (destinationNode) {
            destinationNode.setIncoming(
              destinationNode.getIncoming().map((incoming) => {
                if (
                  incoming.getType() === "direct" &&
                  incoming.getSource() === source &&
                  incoming.getConnection().getId() === connection.getId()
                ) {
                  incoming.setConnection(connectionNode);
                }
                return incoming;
              })
            );
          }
        }
      }

      if (connection.getAction() && type === "value") {
        const outgoingLink = new ASDependencyOutgoingLink({
          type: "direct",
          target: connection.getAction().getActionHandlerId(),
          connection: connectionNode,
        });
        if (
          !sourceNode
            .getOutgoing()
            .some((link) =>
              ASDependencyLinkUtils.isSameLink(link, outgoingLink)
            )
        ) {
          sourceNode.getOutgoing().push(outgoingLink);
        }

        // Create incoming node for the destination
        const destinationNode = this.getItemById(
          connection.getAction().getActionHandlerId()
        );
        if (destinationNode) {
          const incomingLink = new ASDependencyIncomingLink({
            source,
            type: "direct",
            connection: connectionNode,
          });
          if (
            !destinationNode
              .getIncoming()
              .some((link) =>
                ASDependencyLinkUtils.isSameLink(link, incomingLink)
              )
          ) {
            destinationNode.getIncoming().push(incomingLink);
          }
        }
      }
    }
  }

  public removeDependencyNode(id: string) {
    const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
    const node = this.getItemById(id);
    if (!node) {
      return;
    }
    node.getIncoming().forEach((incomingNode) => {
      // Find the related source node that goes to this node
      const sourceNode = this.getItemById(incomingNode.getSource());

      // Remove the coresponding outgoingNode from the source outgoing's array
      sourceNode?.setOutgoing(
        sourceNode.getOutgoing().filter((outgoing) => {
          return (
            outgoing.getConnection().getId() !==
            incomingNode.getConnection().getId()
          );
        })
      );
      // Remove object instance
      if (sourceNode) {
        const sourceType = sourceNode.getType();
        switch (sourceType) {
          case "SCREEN":
            // If source type is screen -> This incomingNode is either event or a widget's property
            if (incomingNode.getConnection().getType() === "widget") {
              const screen = currentApp
                .getScreenList()
                .getItemById(sourceNode.getId());
              const widgetId = incomingNode.getConnection().getId();
              const widget = screen?.getWidgetList().getItemById(widgetId);
              const propertyId = incomingNode
                .getConnection()
                .getMeta().property;
              if (propertyId) {
                const property = widget?.getPropertyById(propertyId as string);
                property &&
                  widget?.setProperty(
                    property?.getName(),
                    "null",
                    property.getStyleProp()
                  );
              }
            }
            if (incomingNode.getConnection().getType() === "event") {
              // Event can come from screen or widget
              const screen = currentApp
                .getScreenList()
                .getItemById(sourceNode.getId());
              if (incomingNode.getWidget()) {
                const widgetId = incomingNode.getWidget();
                screen
                  ?.getWidgetList()
                  .getItemById(widgetId)
                  ?.removeEvent(incomingNode.getConnection().getId());
              } else {
                screen?.removeEvent(incomingNode.getConnection().getId());
              }
            }
            break;
          case "WORKFLOW":
            // If source type is workflow -> This incomingNode is an event
            const workflow = currentApp
              .getWorkflowMappingList()
              .getItemById(sourceNode.getId());
            workflow?.removeEvent(incomingNode.getConnection().getId());
            break;
          case "BRANCH":
            // If source type is branch -> This node is an expression
            // Remove the expression in the branch
            // We must delete the reference node if having ( by the statement)
            const branch = currentApp
              .getBranchList()
              .getItemById(sourceNode.getId());
            branch?.removeExpression(incomingNode.getConnection().getId());
            const dataSources = incomingNode.getConnection().getDataSource();
            dataSources.forEach((dataSrc) => {
              const src = this.getItemById(dataSrc.getSource());
              src?.setIncoming(
                src.getIncoming().filter((v) => {
                  return (
                    v.getConnection().getId() !==
                    incomingNode.getConnection().getId()
                  );
                })
              );
            });
            break;
          case "VARIABLE":
            // From variable we can't go to this screen. This case is invalid
            break;
          default:
            break;
        }
      }
      // Remove the incomingNode inside incomming array
      const newIncomming = node
        .getIncoming()
        .filter((incomming) => incomming !== incomingNode);
      node.setIncoming(newIncomming);
    });

    node.getOutgoing().forEach((outgoingNode) => {
      // Find the related destination node that we will reach from this node
      const destinationNode = this.getItemById(outgoingNode.getTarget());

      // Remove the coresponding incomingNode from the destination incoming's array
      destinationNode?.setIncoming(
        destinationNode
          .getIncoming()
          .filter(
            (incoming) =>
              incoming.getConnection().getId() !==
              outgoingNode.getConnection().getId()
          )
      );

      // Remove object instance
      const currentNodeType = node.getType();
      switch (currentNodeType) {
        case "SCREEN":
          // If current node type is screen -> This outgoingNode is an event or a widget property
          if (outgoingNode.getConnection().getType() === "widget") {
            const screen = currentApp.getScreenList().getItemById(node.getId());
            const widgetId = outgoingNode.getConnection().getId();
            const widget = screen?.getWidgetList().getItemById(widgetId);
            const propertyId = outgoingNode.getConnection().getMeta().property;
            if (propertyId) {
              const property = widget?.getPropertyById(propertyId as string);
              property &&
                widget?.setProperty(
                  property?.getName(),
                  "null",
                  property.getStyleProp()
                );
            }
          }
          if (outgoingNode.getConnection().getType() === "event") {
            // Event can come from this screen or a widget of this screen
            const screen = currentApp.getScreenList().getItemById(node.getId());
            if (outgoingNode.getWidget()) {
              const widgetId = outgoingNode.getWidget();
              screen
                ?.getWidgetList()
                .getItemById(widgetId)
                ?.removeEvent(outgoingNode.getConnection().getId());
            } else {
              screen?.removeEvent(outgoingNode.getConnection().getId());
            }
            break;
          }
        case "WORKFLOW":
          // If current node type is workflow -> This outgoingNode is an event
          const workflow = currentApp
            .getWorkflowMappingList()
            .getItemById(node.getId());
          workflow?.removeEvent(outgoingNode.getConnection().getId());
          break;
        case "BRANCH":
          // If current type is branch -> This node is an expression
          const branch = currentApp.getBranchList().getItemById(node.getId());
          branch?.removeExpression(outgoingNode.getConnection().getId());
          // Clean up the data source
          const dataSources = outgoingNode.getConnection().getDataSource();
          dataSources.forEach((dataSrc) => {
            const src = this.getItemById(dataSrc.getSource());
            src?.setIncoming(
              src.getIncoming().filter((v) => {
                return (
                  v.getConnection().getId() !==
                  outgoingNode.getConnection().getId()
                );
              })
            );
          });
          break;
        case "VARIABLE":
          // Variable is going to be consumed only. From variable we can't go to anywhere
          break;
        default:
          break;
      }
      // Remove the outgoingNode inside outgoing array
      const newOutGoing = node
        .getOutgoing()
        .filter((outgoing) => outgoing !== outgoingNode);
      node.setOutgoing(newOutGoing);
    });
    this.deleteItemById(id);
  }

  public addDataMappingReferences(
    nodeId: string,
    key: string,
    dataMap: string,
    connection: ASEvent | ASExpression | ASWidget,
    type: ASDependencyConnectionType
  ) {
    const currentNode = this.getItemById(nodeId);
    if (!currentNode) return;

    const extractDataMap = ASUtils.extractDataMappingSources(dataMap, nodeId);
    const connectionId = connection.getId();
    const connectionNode = new ASDependencyConnection({
      id: connectionId,
      type,
    });

    const addMappingLinks = (
      sourceId: string,
      factor: string,
      isWidget: boolean,
      self: boolean
    ) => {
      const sourceNode = this.getItemById(sourceId);

      if (isWidget) {
        const outgoingLink = new ASDependencyOutgoingLink({
          target: sourceId,
          type: "reference",
          widget: connectionId,
          connection: connectionNode,
        });
        if (
          !currentNode
            .getOutgoing()
            .some((link) =>
              ASDependencyLinkUtils.isSameLink(link, outgoingLink)
            )
        ) {
          outgoingLink.addDataMapping(key, sourceId, factor);
          currentNode.getOutgoing().push(outgoingLink);
        }

        if (!self && sourceNode) {
          const incomingLink = new ASDependencyIncomingLink({
            source: nodeId,
            type: "reference",
            connection: connectionNode,
            widget: connectionId,
          });
          if (
            !sourceNode
              .getIncoming()
              .some((link) =>
                ASDependencyLinkUtils.isSameLink(link, incomingLink)
              )
          ) {
            incomingLink.addDataMapping(key, sourceId, factor);
            sourceNode.getIncoming().push(incomingLink);
          }
        }
      } else {
        const outgoingObj = currentNode
          .getOutgoing()
          .find((o) => o.getConnection().getId() === connectionId);

        if (!outgoingObj) return;

        outgoingObj.addDataMapping(key, sourceId, factor);

        const targetNode = this.getItemById(outgoingObj.getTarget());
        const targetIncoming = targetNode
          ?.getIncoming()
          .find((i) => i.getConnection().getId() === connectionId);
        targetIncoming?.addDataMapping(key, sourceId, factor);

        if (sourceNode) {
          const reference = sourceNode
            .getIncoming()
            .find(
              (i) =>
                i.getSource() === nodeId &&
                i.getConnection().getId() === connectionId &&
                i.getType() === "reference"
            );

          if (reference) {
            reference.addDataMapping(key, sourceId, factor);
          } else {
            const incomingLink = new ASDependencyIncomingLink({
              source: nodeId,
              type: "reference",
              connection: connectionNode,
              widget: outgoingObj.getWidget(),
            });
            if (
              !sourceNode
                .getIncoming()
                .some((link) =>
                  ASDependencyLinkUtils.isSameLink(link, incomingLink)
                )
            ) {
              incomingLink.addDataMapping(key, sourceId, factor);
              sourceNode.getIncoming().push(incomingLink);
            }
          }
        }
      }
    };

    // Process all extracted mappings
    extractDataMap.forEach(({ source, factor, self }) => {
      addMappingLinks(source, factor, type === "widget", self);
    });
  }

  public removeDataMappingReferences(
    nodeId: string,
    key: string,
    dataMap: string,
    connection: ASEvent | ASExpression | ASWidget,
    connectionType: "event" | "expression" | "widget"
  ) {
    const currentNode = this.getItemById(nodeId);

    const outgoings = currentNode?.getOutgoing();
    if (outgoings) {
      for (let i = outgoings.length - 1; i >= 0; i--) {
        const outgoing = outgoings[i];
        const targetId = outgoing.getTarget();

        if (outgoing.getConnection().getId() === connection.getId()) {
          const dataMapIndex = outgoing
            .getDataMapping()
            .findIndex((dt) => dt.getKey() === key);

          if (dataMapIndex !== -1) {
            outgoing.removeDataMapping(dataMapIndex);
          }
          if (
            connectionType === "widget" &&
            outgoing.getType() === "reference"
          ) {
            outgoings.splice(i, 1);
          }
        }

        const targetNode = this.getItemById(targetId);
        targetNode?.getIncoming().forEach((incoming) => {
          if (
            incoming.getSource() === nodeId &&
            incoming.getConnection().getId() === connection.getId() &&
            incoming.getType() === "direct"
          ) {
            const dataMapIndex = incoming
              .getDataMapping()
              .findIndex((dt) => dt.getKey() === key);

            if (dataMapIndex !== -1) {
              incoming.removeDataMapping(dataMapIndex);
            }
          }
        });

        //from here needs to find references of this data mapping and needs to
        const extractedReferences = ASUtils.extractDataMappingSources(
          dataMap,
          nodeId
        );
        extractedReferences.forEach((ref) => {
          const targetId = ref.source;
          const referenceTarget = this.getItemById(targetId);

          const incomingList = referenceTarget?.getIncoming();
          if (incomingList) {
            for (let i = incomingList.length - 1; i >= 0; i--) {
              const incoming = incomingList[i];
              const connectionObj = incoming.getConnection();

              if (
                incoming.getSource() === nodeId &&
                connectionObj?.getId() === connection.getId() &&
                incoming.getType() === "reference"
              ) {
                const dataSource = connectionObj.getDataSource();
                // If there are data sources, we don't remove the entire object—just the specific data mapping.
                // If there are no data sources, we remove the entire object.
                if (dataSource && dataSource.length > 0) {
                  const dataMapping = incoming.getDataMapping();
                  const dataMapIndex = dataMapping.findIndex(
                    (dt) => dt.getKey() === key
                  );
                  if (dataMapIndex !== -1) {
                    incoming.removeDataMapping(dataMapIndex);
                  }
                } else {
                  incomingList.splice(i, 1); // Remove entire incoming
                }
              }
            }
          }
        });
      }
    }
  }

  public removeEventConnectionNode(event: ASEvent) {
    let eventSourceId = event.getParentRef().getId();
    if (event.getParentRefType() === "WIDGET") {
      // Parent of the evnt is the widget so we should find via the screen id
      const widget = event.getParentRef() as ASWidget;
      eventSourceId = widget.getScreenRef().getId();
    }
    const eventDestinationId = event.getEventHandlerId();
    const sourceNode = this.getItemById(eventSourceId);
    const destinationNode = this.getItemById(eventDestinationId);
    const eventConnectionLink = sourceNode
      ?.getOutgoing()
      .find((v) => v.getConnection().getId() === event.getId());
    // Remove the event connection from the outgoing of the source
    sourceNode?.setOutgoing(
      sourceNode
        .getOutgoing()
        .filter((v) => v.getConnection().getId() !== event.getId())
    );
    // Remove the event connection from the incoming of the destination
    destinationNode?.setIncoming(
      destinationNode
        .getIncoming()
        .filter((v) => v.getConnection().getId() !== event.getId())
    );
    // Remove the data mapping reference node of the event
    const dataMappings = eventConnectionLink?.getDataMapping();
    dataMappings?.forEach((dataMapping) => {
      const source = dataMapping.getSource();
      const dataMappingDependencyNode = this.getItemById(source);
      dataMappingDependencyNode?.setIncoming(
        dataMappingDependencyNode.getIncoming().filter((incoming) => {
          if (
            incoming.getType() === "reference" &&
            incoming.getSource() === eventSourceId &&
            incoming.getConnection().getType() === "event" &&
            incoming.getConnection().getId() === event.getId()
          ) {
            // Remove the data mapping reference node
            return false;
          }
          return true;
        })
      );
    });
  }

  public removeExpressionConnectionNode(
    expression: ASExpression,
    type: "default" | "statement" | "value" = "default",
    removeDataMapping: boolean = true
  ) {
    const branchId = expression.getParentRef().getId();

    // Remove the direct expression node inside incoming array of the action handler
    if (expression.getAction() && (type === "value" || type === "default")) {
      // Remove the direct expression node inside outgoing array of the branch
      const branchDependencyNode = this.getItemById(branchId);
      const expressionConnectionLink = branchDependencyNode
        ?.getOutgoing()
        .find((v) => v.getConnection().getId() === expression.getId());
      branchDependencyNode?.setOutgoing(
        branchDependencyNode
          .getOutgoing()
          .filter((v) => v.getConnection().getId() !== expression.getId())
      );

      const expressionHandlerId = expression.getAction().getActionHandlerId();
      const expressionHandlerDependencyNode =
        this.getItemById(expressionHandlerId);
      expressionHandlerDependencyNode?.setIncoming(
        expressionHandlerDependencyNode
          .getIncoming()
          .filter((v) => v.getConnection().getId() !== expression.getId())
      );

      // Remove the data mapping of the action
      if (removeDataMapping) {
        const dataMappings = expressionConnectionLink?.getDataMapping() ?? [];
        dataMappings?.forEach((dataMapping) => {
          const source = dataMapping.getSource();
          const dataMappingDependencyNode = this.getItemById(source);
          dataMappingDependencyNode?.setIncoming(
            dataMappingDependencyNode.getIncoming().filter((incoming) => {
              if (
                incoming.getType() === "reference" &&
                incoming.getSource() === branchId &&
                incoming.getConnection().getType() === "event" &&
                incoming.getConnection().getId() === expression.getId()
              ) {
                // Remove the data mapping reference node
                return false;
              }

              return true;
            })
          );
          expression.getAction().removeDataMapping(dataMapping.getKey(), true);
        });
      }
    }

    // Remove the reference dependency in the expression.statement
    const statement = expression.getStatement(false);
    if (statement && (type === "statement" || type === "default")) {
      const dataSrcs = ASUtils.parseDependenciesId(statement);
      dataSrcs?.forEach((dataSrc) => {
        const dataSrcNode = this.getItemById(dataSrc);
        dataSrcNode?.setIncoming(
          dataSrcNode.getIncoming().filter((incoming) => {
            if (
              incoming.getType() === "reference" &&
              incoming.getSource() === branchId &&
              incoming.getConnection().getType() === "expression" &&
              incoming.getConnection().getId() === expression.getId()
            ) {
              return false;
            }

            return true;
          })
        );
      });
    }
  }

  public removePropertyConnectionNode(property: ASProperty) {
    // Remove the property node from the outgoing array of the screen
    const sourceScreenId = property.getParentRef().getScreenRef().getId();
    const sourceNode = this.getItemById(sourceScreenId);
    if (sourceNode) {
      sourceNode.setOutgoing(
        sourceNode.getOutgoing().filter((outgoing) => {
          if (
            outgoing.getConnection().getType() === "widget" &&
            outgoing.getConnection().getMeta()?.property === property.getId()
          ) {
            return false;
          }
          return true;
        })
      );
    }
    // Remove the property node from the incoming array of the dependencies inside value
    if (property.getValue(false) && property.getValue(false).value) {
      const propertyValue = property.getValue(false).value;
      if (typeof propertyValue === "string") {
        const propertyTargets = ASUtils.parseDependenciesId(propertyValue);
        propertyTargets?.forEach((target) => {
          const targerNode = this.getItemById(target);
          targerNode?.setIncoming(
            targerNode.getIncoming().filter((incoming) => {
              if (
                incoming.getConnection().getType() === "widget" &&
                incoming.getConnection().getMeta()?.property ===
                  property.getId()
              ) {
                return false;
              }
              return true;
            })
          );
        });
      }
    }
  }

  public checkNodeDeletable(id: string) {
    const incommings = this.getItemById(id)?.getIncoming() ?? [];
    const isReferencingDependencyExist =
      incommings?.find(
        (incomingNode) => incomingNode.getType() === "reference"
      ) !== undefined;

    if (!isReferencingDependencyExist) {
      return {
        canDelete: true,
      };
    }

    const contexts = incommings
      .filter((node) => node.getType() === "reference")
      .map((incomingNode) => {
        const parentNodeType = this.getItemById(
          incomingNode.getSource()
        )?.getType();
        if (parentNodeType) {
          const currentApp = AppStudioSDK.getAppManager().getCurrentApp();
          const sourceNodeId = incomingNode.getSource();
          switch (parentNodeType) {
            case "SCREEN":
              // If source type is screen -> This incomingNode is either event or a widget's property
              if (incomingNode.getConnection().getType() === "widget") {
                const screen = currentApp
                  .getScreenList()
                  .getItemById(sourceNodeId);
                const widgetId = incomingNode.getConnection().getId();
                const widget = screen?.getWidgetList().getItemById(widgetId);
                const propertyId = incomingNode
                  .getConnection()
                  .getMeta().property;
                if (propertyId) {
                  const property = widget?.getPropertyById(
                    propertyId as string
                  );
                  return `Screen: ${screen?.getName()} at widget: ${widget?.getName()} via property: ${property?.getName()}`;
                }
                return `Screen: ${screen?.getName()} at widget: ${widget?.getName()}`;
              }
              if (incomingNode.getConnection().getType() === "event") {
                // Event can come from screen or widget
                const screen = currentApp
                  .getScreenList()
                  .getItemById(sourceNodeId);
                if (incomingNode.getWidget()) {
                  const widgetId = incomingNode.getWidget();
                  const widget = screen?.getWidgetList().getItemById(widgetId);
                  const event = widget
                    ?.getEvents()
                    .find(
                      (e) => e.getId() === incomingNode.getConnection().getId()
                    );
                  return `Screen: ${screen?.getName()} at widget: ${widget?.getName()} via event: ${event?.getEvent()} with data mapping: ${JSON.stringify(
                    event?.getDataMapping()
                  )}`;
                } else {
                  const event = screen
                    ?.getEvents()
                    .find(
                      (e) => e.getId() === incomingNode.getConnection().getId()
                    );
                  return `Screen: ${screen?.getName()} via event: ${event?.getEventHandlerType()} with data mapping: ${JSON.stringify(
                    event?.getDataMapping()
                  )}`;
                }
              }
              break;
            case "WORKFLOW":
              // If source type is workflow -> This incomingNode is an event
              const workflow = currentApp
                .getWorkflowMappingList()
                .getItemById(sourceNodeId);
              const event = workflow
                ?.getEvents()
                .find(
                  (e) => e.getId() === incomingNode.getConnection().getId()
                );
              return `Workflow: ${workflow?.getName()} via event: ${event?.getEventHandlerType()} with data mapping: ${JSON.stringify(
                event?.getDataMapping()
              )}`;
            case "BRANCH":
              // If source type is branch -> This node is an expression
              const branch = currentApp
                .getBranchList()
                .getItemById(sourceNodeId);
              const expression = branch
                ?.getexpressions()
                .find(
                  (e) => e.getId() === incomingNode.getConnection().getId()
                );
              return `Branch: ${branch?.getName()} via expression: ${expression?.getStatement()} using action ${expression
                ?.getAction()
                .getActionHandlerName()}`;
            case "VARIABLE":
              const variable = currentApp
                .getVariableList()
                .getItemById(sourceNodeId);
              return `Variable: ${variable?.getName()}`;
            default:
              return "";
              break;
          }
        }
        return "";
      });

    return { canDelete: false, dependencies: incommings, contexts };
  }
}
