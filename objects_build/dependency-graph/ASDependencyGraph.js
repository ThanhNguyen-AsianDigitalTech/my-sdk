"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASDependencyGraph = exports.ASDependencyDataMapping = exports.ASDependencyDataSource = exports.ASDependencyConnection = exports.ASDependencyOutgoingLink = exports.ASDependencyIncomingLink = exports.ASDependencyNode = exports.ASDependencyLinkUtils = void 0;
const ASUtils_1 = require("../main/ASUtils");
const ASObjectList_1 = require("../ASObjectList");
const AppStudioSDK_1 = require("../axios-config/AppStudioSDK");
class ASDependencyLinkUtils {
    static isSameLink(a, b) {
        return ASDependencyLinkUtils.deepEqual(a.toJSON(), b.toJSON());
    }
    static deepEqual(obj1, obj2) {
        if (obj1 === obj2)
            return true;
        if (typeof obj1 !== "object" ||
            typeof obj2 !== "object" ||
            obj1 === null ||
            obj2 === null) {
            return false;
        }
        const keys1 = Object.keys(obj1);
        const keys2 = Object.keys(obj2);
        if (keys1.length !== keys2.length)
            return false;
        for (const key of keys1) {
            if (!keys2.includes(key))
                return false;
            if (!ASDependencyLinkUtils.deepEqual(obj1[key], obj2[key]))
                return false;
        }
        return true;
    }
}
exports.ASDependencyLinkUtils = ASDependencyLinkUtils;
class ASDependencyNode {
    constructor(data) {
        this.incoming = [];
        this.outgoing = [];
        this.id = data.id;
        this.type = data.type;
        this.incoming = (data.incoming || []).map((item) => new ASDependencyIncomingLink(item));
        this.outgoing = (data.outgoing || []).map((item) => new ASDependencyOutgoingLink(item));
    }
    getId() {
        return this.id;
    }
    setId(value) {
        this.id = value;
    }
    getType() {
        return this.type;
    }
    setType(value) {
        this.type = value;
    }
    getIncoming() {
        return this.incoming;
    }
    setIncoming(value) {
        this.incoming = value;
    }
    getOutgoing() {
        return this.outgoing;
    }
    setOutgoing(value) {
        this.outgoing = value;
    }
}
exports.ASDependencyNode = ASDependencyNode;
class ASDependencyIncomingLink {
    constructor(data) {
        this.source = data.source;
        this.type = data.type;
        this.connection = new ASDependencyConnection(data.connection);
        this.dataMapping = (data.dataMapping || []).map((item) => new ASDependencyDataMapping(item));
        this.widget = data.widget;
    }
    toJSON() {
        return {
            source: this.source,
            type: this.type,
            connection: this.connection,
            widget: this.widget,
            dataMapping: this.dataMapping,
        };
    }
    getWidget() {
        return this.widget;
    }
    setWidget(value) {
        this.widget = value;
    }
    getSource() {
        return this.source;
    }
    setSource(value) {
        this.source = value;
    }
    getType() {
        return this.type;
    }
    setType(value) {
        this.type = value;
    }
    getConnection() {
        return this.connection;
    }
    setConnection(value) {
        this.connection = value;
    }
    getDataMapping() {
        return this.dataMapping;
    }
    setDataMapping(value) {
        this.dataMapping = value;
    }
    addDataMapping(key, source, factor) {
        const dataMappingInstance = new ASDependencyDataMapping({
            key,
            source,
            factor,
        });
        this.dataMapping.push(dataMappingInstance);
    }
    delete() {
        if (this.connection.getType() === "event") {
            // For event we need to delete the coresponding event
        }
        if (this.connection.getType() === "expression") {
            // For event we need to delete
        }
    }
    removeDataMapping(index) {
        this.dataMapping.splice(index, 1);
    }
}
exports.ASDependencyIncomingLink = ASDependencyIncomingLink;
class ASDependencyOutgoingLink {
    constructor(data) {
        this.target = data.target;
        this.type = data.type;
        this.connection = new ASDependencyConnection(data.connection);
        this.widget = data.widget;
        this.dataMapping = (data.dataMapping || []).map((item) => new ASDependencyDataMapping(item));
    }
    toJSON() {
        return {
            target: this.target,
            type: this.type,
            connection: this.connection,
            widget: this.widget,
            dataMapping: this.dataMapping,
        };
    }
    delete() { }
    getTarget() {
        return this.target;
    }
    setTarget(value) {
        this.target = value;
    }
    getType() {
        return this.type;
    }
    setType(value) {
        this.type = value;
    }
    getConnection() {
        return this.connection;
    }
    setConnection(value) {
        this.connection = value;
    }
    getWidget() {
        return this.widget;
    }
    setWidget(value) {
        this.widget = value;
    }
    getDataMapping() {
        return this.dataMapping;
    }
    setDataMapping(value) {
        this.dataMapping = value;
    }
    addDataMapping(key, source, factor) {
        const dataMappingInstance = new ASDependencyDataMapping({
            key,
            source,
            factor,
        });
        this.dataMapping.push(dataMappingInstance);
    }
    removeDataMapping(index) {
        this.dataMapping.splice(index, 1);
    }
}
exports.ASDependencyOutgoingLink = ASDependencyOutgoingLink;
class ASDependencyConnection {
    constructor(data) {
        this.id = data.id;
        this.type = data.type;
        this.dataSource = data.dataSource || [];
        this.meta = data.meta || {};
    }
    getId() {
        return this.id;
    }
    setId(value) {
        this.id = value;
    }
    getType() {
        return this.type;
    }
    setType(value) {
        this.type = value;
    }
    getDataSource() {
        return this.dataSource || [];
    }
    setDataSource(value) {
        this.dataSource = value;
    }
    getMeta() {
        return this.meta;
    }
    setMeta(value) {
        this.meta = value;
    }
}
exports.ASDependencyConnection = ASDependencyConnection;
class ASDependencyDataSource {
    constructor(data) {
        this.source = data.source;
        this.factor = data.factor;
    }
    getSource() {
        return this.source;
    }
    setSource(value) {
        this.source = value;
    }
    getFactor() {
        return this.factor;
    }
    setFactor(value) {
        this.factor = value;
    }
}
exports.ASDependencyDataSource = ASDependencyDataSource;
class ASDependencyDataMapping {
    constructor(data) {
        this.key = data.key;
        this.source = data.source;
        this.factor = data.factor;
    }
    getKey() {
        return this.key;
    }
    setKey(value) {
        this.key = value;
    }
    getSource() {
        return this.source;
    }
    setSource(value) {
        this.source = value;
    }
    getFactor() {
        return this.factor;
    }
    setFactor(value) {
        this.factor = value;
    }
}
exports.ASDependencyDataMapping = ASDependencyDataMapping;
class ASDependencyGraph extends ASObjectList_1.ASObjectList {
    addDependencyNode(node) {
        const isItemExist = this.isItemExist(node.getId());
        if (!isItemExist)
            this.addItem(node);
    }
    addPropertyReference(source, connection, type) {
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
                    const propertyTargets = ASUtils_1.ASUtils.parseDependenciesId(propertyValue);
                    propertyTargets === null || propertyTargets === void 0 ? void 0 : propertyTargets.forEach((target) => {
                        const outgoingLink = new ASDependencyOutgoingLink({
                            type,
                            target: target,
                            connection: connectionNode,
                        });
                        if (!sourceNode
                            .getOutgoing()
                            .some((link) => ASDependencyLinkUtils.isSameLink(link, outgoingLink))) {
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
                            if (!destinationNode
                                .getIncoming()
                                .some((link) => ASDependencyLinkUtils.isSameLink(link, incomingLink))) {
                                destinationNode.getIncoming().push(incomingLink);
                            }
                        }
                    });
                }
            }
        }
    }
    addEventReference(source, connection, type) {
        const sourceNode = this.getItemById(source);
        // Create outgoing node from the source
        if (sourceNode) {
            const widget = connection.getParentRef().getId();
            const connectionNode = new ASDependencyConnection({
                id: connection.getId(),
                type: "event",
            });
            const connectionIsWidget = connection.getParentRefType() === "WIDGET";
            const outgoingLink = new ASDependencyOutgoingLink(Object.assign({ type, target: connection.getEventHandlerId(), connection: connectionNode }, (connectionIsWidget && {
                widget,
            })));
            if (!sourceNode
                .getOutgoing()
                .some((link) => ASDependencyLinkUtils.isSameLink(link, outgoingLink))) {
                sourceNode.getOutgoing().push(outgoingLink);
            }
            // Create incoming node for the destination
            const destinationNode = this.getItemById(connection.getEventHandlerId());
            if (destinationNode) {
                const incomingLink = new ASDependencyIncomingLink(Object.assign({ source,
                    type, connection: connectionNode }, (connectionIsWidget && {
                    widget,
                })));
                if (!destinationNode
                    .getIncoming()
                    .some((link) => ASDependencyLinkUtils.isSameLink(link, incomingLink))) {
                    destinationNode.getIncoming().push(incomingLink);
                }
            }
        }
    }
    addExpressionReference(source, connection, type) {
        var _a, _b, _c, _d;
        const sourceNode = this.getItemById(source);
        // Create outgoing node from the source
        if (sourceNode) {
            // Handle expression connection type
            const dataSource = ((_b = ASUtils_1.ASUtils.extractDataSourceProperties((_a = connection.getStatement(false)) !== null && _a !== void 0 ? _a : "")) !== null && _b !== void 0 ? _b : []).map((dataSrcString) => new ASDependencyDataSource({
                source: dataSrcString.source,
                factor: dataSrcString.factor,
            }));
            const connectionNode = new ASDependencyConnection({
                id: connection.getId(),
                type: "expression",
                dataSource,
            });
            if (type === "statement") {
                const dataMapping = (_d = (_c = sourceNode
                    .getOutgoing()
                    .find((outgoing) => outgoing.getConnection().getId() === connection.getId())) === null || _c === void 0 ? void 0 : _c.getDataMapping()) !== null && _d !== void 0 ? _d : [];
                dataSource.forEach((dataSource) => {
                    const dataSrcNode = this.getItemById(dataSource.getSource());
                    const incomingLink = new ASDependencyIncomingLink({
                        source,
                        type: "reference",
                        connection: connectionNode,
                        dataMapping,
                    });
                    if (!(dataSrcNode === null || dataSrcNode === void 0 ? void 0 : dataSrcNode.getIncoming().some((link) => ASDependencyLinkUtils.isSameLink(link, incomingLink)))) {
                        dataSrcNode === null || dataSrcNode === void 0 ? void 0 : dataSrcNode.getIncoming().push(incomingLink);
                    }
                });
                if (connection.getAction()) {
                    // Update dataSource for outgoing of the current source node
                    sourceNode.setOutgoing(sourceNode.getOutgoing().map((outgoing) => {
                        if (outgoing.getType() === "direct" &&
                            outgoing.getTarget() ===
                                connection.getAction().getActionHandlerId() &&
                            outgoing.getConnection().getId() === connection.getId()) {
                            outgoing.setConnection(connectionNode);
                        }
                        return outgoing;
                    }));
                    // Update dataSource for incoming of the handler node
                    const destinationNode = this.getItemById(connection.getAction().getActionHandlerId());
                    if (destinationNode) {
                        destinationNode.setIncoming(destinationNode.getIncoming().map((incoming) => {
                            if (incoming.getType() === "direct" &&
                                incoming.getSource() === source &&
                                incoming.getConnection().getId() === connection.getId()) {
                                incoming.setConnection(connectionNode);
                            }
                            return incoming;
                        }));
                    }
                }
            }
            if (connection.getAction() && type === "value") {
                const outgoingLink = new ASDependencyOutgoingLink({
                    type: "direct",
                    target: connection.getAction().getActionHandlerId(),
                    connection: connectionNode,
                });
                if (!sourceNode
                    .getOutgoing()
                    .some((link) => ASDependencyLinkUtils.isSameLink(link, outgoingLink))) {
                    sourceNode.getOutgoing().push(outgoingLink);
                }
                // Create incoming node for the destination
                const destinationNode = this.getItemById(connection.getAction().getActionHandlerId());
                if (destinationNode) {
                    const incomingLink = new ASDependencyIncomingLink({
                        source,
                        type: "direct",
                        connection: connectionNode,
                    });
                    if (!destinationNode
                        .getIncoming()
                        .some((link) => ASDependencyLinkUtils.isSameLink(link, incomingLink))) {
                        destinationNode.getIncoming().push(incomingLink);
                    }
                }
            }
        }
    }
    removeDependencyNode(id) {
        const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
        const node = this.getItemById(id);
        if (!node) {
            return;
        }
        node.getIncoming().forEach((incomingNode) => {
            var _a;
            // Find the related source node that goes to this node
            const sourceNode = this.getItemById(incomingNode.getSource());
            // Remove the coresponding outgoingNode from the source outgoing's array
            sourceNode === null || sourceNode === void 0 ? void 0 : sourceNode.setOutgoing(sourceNode.getOutgoing().filter((outgoing) => {
                return (outgoing.getConnection().getId() !==
                    incomingNode.getConnection().getId());
            }));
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
                            const widget = screen === null || screen === void 0 ? void 0 : screen.getWidgetList().getItemById(widgetId);
                            const propertyId = incomingNode
                                .getConnection()
                                .getMeta().property;
                            if (propertyId) {
                                const property = widget === null || widget === void 0 ? void 0 : widget.getPropertyById(propertyId);
                                property &&
                                    (widget === null || widget === void 0 ? void 0 : widget.setProperty(property === null || property === void 0 ? void 0 : property.getName(), "null", property.getStyleProp()));
                            }
                        }
                        if (incomingNode.getConnection().getType() === "event") {
                            // Event can come from screen or widget
                            const screen = currentApp
                                .getScreenList()
                                .getItemById(sourceNode.getId());
                            if (incomingNode.getWidget()) {
                                const widgetId = incomingNode.getWidget();
                                (_a = screen === null || screen === void 0 ? void 0 : screen.getWidgetList().getItemById(widgetId)) === null || _a === void 0 ? void 0 : _a.removeEvent(incomingNode.getConnection().getId());
                            }
                            else {
                                screen === null || screen === void 0 ? void 0 : screen.removeEvent(incomingNode.getConnection().getId());
                            }
                        }
                        break;
                    case "WORKFLOW":
                        // If source type is workflow -> This incomingNode is an event
                        const workflow = currentApp
                            .getWorkflowMappingList()
                            .getItemById(sourceNode.getId());
                        workflow === null || workflow === void 0 ? void 0 : workflow.removeEvent(incomingNode.getConnection().getId());
                        break;
                    case "BRANCH":
                        // If source type is branch -> This node is an expression
                        // Remove the expression in the branch
                        // We must delete the reference node if having ( by the statement)
                        const branch = currentApp
                            .getBranchList()
                            .getItemById(sourceNode.getId());
                        branch === null || branch === void 0 ? void 0 : branch.removeExpression(incomingNode.getConnection().getId());
                        const dataSources = incomingNode.getConnection().getDataSource();
                        dataSources.forEach((dataSrc) => {
                            const src = this.getItemById(dataSrc.getSource());
                            src === null || src === void 0 ? void 0 : src.setIncoming(src.getIncoming().filter((v) => {
                                return (v.getConnection().getId() !==
                                    incomingNode.getConnection().getId());
                            }));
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
            var _a;
            // Find the related destination node that we will reach from this node
            const destinationNode = this.getItemById(outgoingNode.getTarget());
            // Remove the coresponding incomingNode from the destination incoming's array
            destinationNode === null || destinationNode === void 0 ? void 0 : destinationNode.setIncoming(destinationNode
                .getIncoming()
                .filter((incoming) => incoming.getConnection().getId() !==
                outgoingNode.getConnection().getId()));
            // Remove object instance
            const currentNodeType = node.getType();
            switch (currentNodeType) {
                case "SCREEN":
                    // If current node type is screen -> This outgoingNode is an event or a widget property
                    if (outgoingNode.getConnection().getType() === "widget") {
                        const screen = currentApp.getScreenList().getItemById(node.getId());
                        const widgetId = outgoingNode.getConnection().getId();
                        const widget = screen === null || screen === void 0 ? void 0 : screen.getWidgetList().getItemById(widgetId);
                        const propertyId = outgoingNode.getConnection().getMeta().property;
                        if (propertyId) {
                            const property = widget === null || widget === void 0 ? void 0 : widget.getPropertyById(propertyId);
                            property &&
                                (widget === null || widget === void 0 ? void 0 : widget.setProperty(property === null || property === void 0 ? void 0 : property.getName(), "null", property.getStyleProp()));
                        }
                    }
                    if (outgoingNode.getConnection().getType() === "event") {
                        // Event can come from this screen or a widget of this screen
                        const screen = currentApp.getScreenList().getItemById(node.getId());
                        if (outgoingNode.getWidget()) {
                            const widgetId = outgoingNode.getWidget();
                            (_a = screen === null || screen === void 0 ? void 0 : screen.getWidgetList().getItemById(widgetId)) === null || _a === void 0 ? void 0 : _a.removeEvent(outgoingNode.getConnection().getId());
                        }
                        else {
                            screen === null || screen === void 0 ? void 0 : screen.removeEvent(outgoingNode.getConnection().getId());
                        }
                        break;
                    }
                case "WORKFLOW":
                    // If current node type is workflow -> This outgoingNode is an event
                    const workflow = currentApp
                        .getWorkflowMappingList()
                        .getItemById(node.getId());
                    workflow === null || workflow === void 0 ? void 0 : workflow.removeEvent(outgoingNode.getConnection().getId());
                    break;
                case "BRANCH":
                    // If current type is branch -> This node is an expression
                    const branch = currentApp.getBranchList().getItemById(node.getId());
                    branch === null || branch === void 0 ? void 0 : branch.removeExpression(outgoingNode.getConnection().getId());
                    // Clean up the data source
                    const dataSources = outgoingNode.getConnection().getDataSource();
                    dataSources.forEach((dataSrc) => {
                        const src = this.getItemById(dataSrc.getSource());
                        src === null || src === void 0 ? void 0 : src.setIncoming(src.getIncoming().filter((v) => {
                            return (v.getConnection().getId() !==
                                outgoingNode.getConnection().getId());
                        }));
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
    addDataMappingReferences(nodeId, key, dataMap, connection, type) {
        const currentNode = this.getItemById(nodeId);
        if (!currentNode)
            return;
        const extractDataMap = ASUtils_1.ASUtils.extractDataMappingSources(dataMap, nodeId);
        const connectionId = connection.getId();
        const connectionNode = new ASDependencyConnection({
            id: connectionId,
            type,
        });
        const addMappingLinks = (sourceId, factor, isWidget, self) => {
            const sourceNode = this.getItemById(sourceId);
            if (isWidget) {
                const outgoingLink = new ASDependencyOutgoingLink({
                    target: sourceId,
                    type: "reference",
                    widget: connectionId,
                    connection: connectionNode,
                });
                if (!currentNode
                    .getOutgoing()
                    .some((link) => ASDependencyLinkUtils.isSameLink(link, outgoingLink))) {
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
                    if (!sourceNode
                        .getIncoming()
                        .some((link) => ASDependencyLinkUtils.isSameLink(link, incomingLink))) {
                        incomingLink.addDataMapping(key, sourceId, factor);
                        sourceNode.getIncoming().push(incomingLink);
                    }
                }
            }
            else {
                const outgoingObj = currentNode
                    .getOutgoing()
                    .find((o) => o.getConnection().getId() === connectionId);
                if (!outgoingObj)
                    return;
                outgoingObj.addDataMapping(key, sourceId, factor);
                const targetNode = this.getItemById(outgoingObj.getTarget());
                const targetIncoming = targetNode === null || targetNode === void 0 ? void 0 : targetNode.getIncoming().find((i) => i.getConnection().getId() === connectionId);
                targetIncoming === null || targetIncoming === void 0 ? void 0 : targetIncoming.addDataMapping(key, sourceId, factor);
                if (sourceNode) {
                    const reference = sourceNode
                        .getIncoming()
                        .find((i) => i.getSource() === nodeId &&
                        i.getConnection().getId() === connectionId &&
                        i.getType() === "reference");
                    if (reference) {
                        reference.addDataMapping(key, sourceId, factor);
                    }
                    else {
                        const incomingLink = new ASDependencyIncomingLink({
                            source: nodeId,
                            type: "reference",
                            connection: connectionNode,
                            widget: outgoingObj.getWidget(),
                        });
                        if (!sourceNode
                            .getIncoming()
                            .some((link) => ASDependencyLinkUtils.isSameLink(link, incomingLink))) {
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
    removeDataMappingReferences(nodeId, key, dataMap, connection, connectionType) {
        const currentNode = this.getItemById(nodeId);
        const outgoings = currentNode === null || currentNode === void 0 ? void 0 : currentNode.getOutgoing();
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
                    if (connectionType === "widget" &&
                        outgoing.getType() === "reference") {
                        outgoings.splice(i, 1);
                    }
                }
                const targetNode = this.getItemById(targetId);
                targetNode === null || targetNode === void 0 ? void 0 : targetNode.getIncoming().forEach((incoming) => {
                    if (incoming.getSource() === nodeId &&
                        incoming.getConnection().getId() === connection.getId() &&
                        incoming.getType() === "direct") {
                        const dataMapIndex = incoming
                            .getDataMapping()
                            .findIndex((dt) => dt.getKey() === key);
                        if (dataMapIndex !== -1) {
                            incoming.removeDataMapping(dataMapIndex);
                        }
                    }
                });
                //from here needs to find references of this data mapping and needs to
                const extractedReferences = ASUtils_1.ASUtils.extractDataMappingSources(dataMap, nodeId);
                extractedReferences.forEach((ref) => {
                    const targetId = ref.source;
                    const referenceTarget = this.getItemById(targetId);
                    const incomingList = referenceTarget === null || referenceTarget === void 0 ? void 0 : referenceTarget.getIncoming();
                    if (incomingList) {
                        for (let i = incomingList.length - 1; i >= 0; i--) {
                            const incoming = incomingList[i];
                            const connectionObj = incoming.getConnection();
                            if (incoming.getSource() === nodeId &&
                                (connectionObj === null || connectionObj === void 0 ? void 0 : connectionObj.getId()) === connection.getId() &&
                                incoming.getType() === "reference") {
                                const dataSource = connectionObj.getDataSource();
                                // If there are data sources, we don't remove the entire object—just the specific data mapping.
                                // If there are no data sources, we remove the entire object.
                                if (dataSource && dataSource.length > 0) {
                                    const dataMapping = incoming.getDataMapping();
                                    const dataMapIndex = dataMapping.findIndex((dt) => dt.getKey() === key);
                                    if (dataMapIndex !== -1) {
                                        incoming.removeDataMapping(dataMapIndex);
                                    }
                                }
                                else {
                                    incomingList.splice(i, 1); // Remove entire incoming
                                }
                            }
                        }
                    }
                });
            }
        }
    }
    removeEventConnectionNode(event) {
        let eventSourceId = event.getParentRef().getId();
        if (event.getParentRefType() === "WIDGET") {
            // Parent of the evnt is the widget so we should find via the screen id
            const widget = event.getParentRef();
            eventSourceId = widget.getScreenRef().getId();
        }
        const eventDestinationId = event.getEventHandlerId();
        const sourceNode = this.getItemById(eventSourceId);
        const destinationNode = this.getItemById(eventDestinationId);
        const eventConnectionLink = sourceNode === null || sourceNode === void 0 ? void 0 : sourceNode.getOutgoing().find((v) => v.getConnection().getId() === event.getId());
        // Remove the event connection from the outgoing of the source
        sourceNode === null || sourceNode === void 0 ? void 0 : sourceNode.setOutgoing(sourceNode
            .getOutgoing()
            .filter((v) => v.getConnection().getId() !== event.getId()));
        // Remove the event connection from the incoming of the destination
        destinationNode === null || destinationNode === void 0 ? void 0 : destinationNode.setIncoming(destinationNode
            .getIncoming()
            .filter((v) => v.getConnection().getId() !== event.getId()));
        // Remove the data mapping reference node of the event
        const dataMappings = eventConnectionLink === null || eventConnectionLink === void 0 ? void 0 : eventConnectionLink.getDataMapping();
        dataMappings === null || dataMappings === void 0 ? void 0 : dataMappings.forEach((dataMapping) => {
            const source = dataMapping.getSource();
            const dataMappingDependencyNode = this.getItemById(source);
            dataMappingDependencyNode === null || dataMappingDependencyNode === void 0 ? void 0 : dataMappingDependencyNode.setIncoming(dataMappingDependencyNode.getIncoming().filter((incoming) => {
                if (incoming.getType() === "reference" &&
                    incoming.getSource() === eventSourceId &&
                    incoming.getConnection().getType() === "event" &&
                    incoming.getConnection().getId() === event.getId()) {
                    // Remove the data mapping reference node
                    return false;
                }
                return true;
            }));
        });
    }
    removeExpressionConnectionNode(expression, type = "default", removeDataMapping = true) {
        var _a;
        const branchId = expression.getParentRef().getId();
        // Remove the direct expression node inside incoming array of the action handler
        if (expression.getAction() && (type === "value" || type === "default")) {
            // Remove the direct expression node inside outgoing array of the branch
            const branchDependencyNode = this.getItemById(branchId);
            const expressionConnectionLink = branchDependencyNode === null || branchDependencyNode === void 0 ? void 0 : branchDependencyNode.getOutgoing().find((v) => v.getConnection().getId() === expression.getId());
            branchDependencyNode === null || branchDependencyNode === void 0 ? void 0 : branchDependencyNode.setOutgoing(branchDependencyNode
                .getOutgoing()
                .filter((v) => v.getConnection().getId() !== expression.getId()));
            const expressionHandlerId = expression.getAction().getActionHandlerId();
            const expressionHandlerDependencyNode = this.getItemById(expressionHandlerId);
            expressionHandlerDependencyNode === null || expressionHandlerDependencyNode === void 0 ? void 0 : expressionHandlerDependencyNode.setIncoming(expressionHandlerDependencyNode
                .getIncoming()
                .filter((v) => v.getConnection().getId() !== expression.getId()));
            // Remove the data mapping of the action
            if (removeDataMapping) {
                const dataMappings = (_a = expressionConnectionLink === null || expressionConnectionLink === void 0 ? void 0 : expressionConnectionLink.getDataMapping()) !== null && _a !== void 0 ? _a : [];
                dataMappings === null || dataMappings === void 0 ? void 0 : dataMappings.forEach((dataMapping) => {
                    const source = dataMapping.getSource();
                    const dataMappingDependencyNode = this.getItemById(source);
                    dataMappingDependencyNode === null || dataMappingDependencyNode === void 0 ? void 0 : dataMappingDependencyNode.setIncoming(dataMappingDependencyNode.getIncoming().filter((incoming) => {
                        if (incoming.getType() === "reference" &&
                            incoming.getSource() === branchId &&
                            incoming.getConnection().getType() === "event" &&
                            incoming.getConnection().getId() === expression.getId()) {
                            // Remove the data mapping reference node
                            return false;
                        }
                        return true;
                    }));
                    expression.getAction().removeDataMapping(dataMapping.getKey(), true);
                });
            }
        }
        // Remove the reference dependency in the expression.statement
        const statement = expression.getStatement(false);
        if (statement && (type === "statement" || type === "default")) {
            const dataSrcs = ASUtils_1.ASUtils.parseDependenciesId(statement);
            dataSrcs === null || dataSrcs === void 0 ? void 0 : dataSrcs.forEach((dataSrc) => {
                const dataSrcNode = this.getItemById(dataSrc);
                dataSrcNode === null || dataSrcNode === void 0 ? void 0 : dataSrcNode.setIncoming(dataSrcNode.getIncoming().filter((incoming) => {
                    if (incoming.getType() === "reference" &&
                        incoming.getSource() === branchId &&
                        incoming.getConnection().getType() === "expression" &&
                        incoming.getConnection().getId() === expression.getId()) {
                        return false;
                    }
                    return true;
                }));
            });
        }
    }
    removePropertyConnectionNode(property) {
        // Remove the property node from the outgoing array of the screen
        const sourceScreenId = property.getParentRef().getScreenRef().getId();
        const sourceNode = this.getItemById(sourceScreenId);
        if (sourceNode) {
            sourceNode.setOutgoing(sourceNode.getOutgoing().filter((outgoing) => {
                var _a;
                if (outgoing.getConnection().getType() === "widget" &&
                    ((_a = outgoing.getConnection().getMeta()) === null || _a === void 0 ? void 0 : _a.property) === property.getId()) {
                    return false;
                }
                return true;
            }));
        }
        // Remove the property node from the incoming array of the dependencies inside value
        if (property.getValue(false) && property.getValue(false).value) {
            const propertyValue = property.getValue(false).value;
            if (typeof propertyValue === "string") {
                const propertyTargets = ASUtils_1.ASUtils.parseDependenciesId(propertyValue);
                propertyTargets === null || propertyTargets === void 0 ? void 0 : propertyTargets.forEach((target) => {
                    const targerNode = this.getItemById(target);
                    targerNode === null || targerNode === void 0 ? void 0 : targerNode.setIncoming(targerNode.getIncoming().filter((incoming) => {
                        var _a;
                        if (incoming.getConnection().getType() === "widget" &&
                            ((_a = incoming.getConnection().getMeta()) === null || _a === void 0 ? void 0 : _a.property) ===
                                property.getId()) {
                            return false;
                        }
                        return true;
                    }));
                });
            }
        }
    }
    checkNodeDeletable(id) {
        var _a, _b;
        const incommings = (_b = (_a = this.getItemById(id)) === null || _a === void 0 ? void 0 : _a.getIncoming()) !== null && _b !== void 0 ? _b : [];
        const isReferencingDependencyExist = (incommings === null || incommings === void 0 ? void 0 : incommings.find((incomingNode) => incomingNode.getType() === "reference")) !== undefined;
        if (!isReferencingDependencyExist) {
            return {
                canDelete: true,
            };
        }
        const contexts = incommings
            .filter((node) => node.getType() === "reference")
            .map((incomingNode) => {
            var _a;
            const parentNodeType = (_a = this.getItemById(incomingNode.getSource())) === null || _a === void 0 ? void 0 : _a.getType();
            if (parentNodeType) {
                const currentApp = AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp();
                const sourceNodeId = incomingNode.getSource();
                switch (parentNodeType) {
                    case "SCREEN":
                        // If source type is screen -> This incomingNode is either event or a widget's property
                        if (incomingNode.getConnection().getType() === "widget") {
                            const screen = currentApp
                                .getScreenList()
                                .getItemById(sourceNodeId);
                            const widgetId = incomingNode.getConnection().getId();
                            const widget = screen === null || screen === void 0 ? void 0 : screen.getWidgetList().getItemById(widgetId);
                            const propertyId = incomingNode
                                .getConnection()
                                .getMeta().property;
                            if (propertyId) {
                                const property = widget === null || widget === void 0 ? void 0 : widget.getPropertyById(propertyId);
                                return `Screen: ${screen === null || screen === void 0 ? void 0 : screen.getName()} at widget: ${widget === null || widget === void 0 ? void 0 : widget.getName()} via property: ${property === null || property === void 0 ? void 0 : property.getName()}`;
                            }
                            return `Screen: ${screen === null || screen === void 0 ? void 0 : screen.getName()} at widget: ${widget === null || widget === void 0 ? void 0 : widget.getName()}`;
                        }
                        if (incomingNode.getConnection().getType() === "event") {
                            // Event can come from screen or widget
                            const screen = currentApp
                                .getScreenList()
                                .getItemById(sourceNodeId);
                            if (incomingNode.getWidget()) {
                                const widgetId = incomingNode.getWidget();
                                const widget = screen === null || screen === void 0 ? void 0 : screen.getWidgetList().getItemById(widgetId);
                                const event = widget === null || widget === void 0 ? void 0 : widget.getEvents().find((e) => e.getId() === incomingNode.getConnection().getId());
                                return `Screen: ${screen === null || screen === void 0 ? void 0 : screen.getName()} at widget: ${widget === null || widget === void 0 ? void 0 : widget.getName()} via event: ${event === null || event === void 0 ? void 0 : event.getEvent()} with data mapping: ${JSON.stringify(event === null || event === void 0 ? void 0 : event.getDataMapping())}`;
                            }
                            else {
                                const event = screen === null || screen === void 0 ? void 0 : screen.getEvents().find((e) => e.getId() === incomingNode.getConnection().getId());
                                return `Screen: ${screen === null || screen === void 0 ? void 0 : screen.getName()} via event: ${event === null || event === void 0 ? void 0 : event.getEventHandlerType()} with data mapping: ${JSON.stringify(event === null || event === void 0 ? void 0 : event.getDataMapping())}`;
                            }
                        }
                        break;
                    case "WORKFLOW":
                        // If source type is workflow -> This incomingNode is an event
                        const workflow = currentApp
                            .getWorkflowMappingList()
                            .getItemById(sourceNodeId);
                        const event = workflow === null || workflow === void 0 ? void 0 : workflow.getEvents().find((e) => e.getId() === incomingNode.getConnection().getId());
                        return `Workflow: ${workflow === null || workflow === void 0 ? void 0 : workflow.getName()} via event: ${event === null || event === void 0 ? void 0 : event.getEventHandlerType()} with data mapping: ${JSON.stringify(event === null || event === void 0 ? void 0 : event.getDataMapping())}`;
                    case "BRANCH":
                        // If source type is branch -> This node is an expression
                        const branch = currentApp
                            .getBranchList()
                            .getItemById(sourceNodeId);
                        const expression = branch === null || branch === void 0 ? void 0 : branch.getexpressions().find((e) => e.getId() === incomingNode.getConnection().getId());
                        return `Branch: ${branch === null || branch === void 0 ? void 0 : branch.getName()} via expression: ${expression === null || expression === void 0 ? void 0 : expression.getStatement()} using action ${expression === null || expression === void 0 ? void 0 : expression.getAction().getActionHandlerName()}`;
                    case "VARIABLE":
                        const variable = currentApp
                            .getVariableList()
                            .getItemById(sourceNodeId);
                        return `Variable: ${variable === null || variable === void 0 ? void 0 : variable.getName()}`;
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
exports.ASDependencyGraph = ASDependencyGraph;
