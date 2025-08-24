"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASWidgetList = void 0;
const ASObjectList_1 = require("./ASObjectList");
const enums_1 = require("./main/enums");
class ASWidgetList extends ASObjectList_1.ASObjectList {
    constructor() {
        super(...arguments);
        this.getRootContainer = () => {
            const rootContainer = this.getItems()[0];
            return rootContainer;
        };
        this.isFormWidgetExist = () => {
            return this.checkFormWidgetExist();
        };
        this.getEventsArray = (widgets) => {
            return widgets.map((widget) => {
                // Ensure you properly include all properties required by ASWidget
                return Object.assign(Object.assign({}, widget), { 
                    // Transform events while ensuring they match the expected type
                    events: widget.getEvents().map((event) => ({
                        id: event.getId(),
                        event: event.getEvent(),
                        eventHandlerType: event.getEventHandlerType(),
                        eventHandler: event.getEventHandlerId(),
                        dataMapping: event.getDataMapping(),
                        errorMessage: event.getErrorMessage(),
                    })), 
                    // Recursively process child widgets if they exist
                    widgets: widget.getWidgets()
                        ? this.getEventsArray(widget.getWidgets())
                        : [] }); // Type assertion to ensure the returned object matches ASWidget
            });
        };
        this.getPayload = (widgetTree) => {
            const widgetArr = widgetTree ? widgetTree : this.getItems();
            // Using Promise.all to handle the array of Promises from the map function
            return widgetArr.map((widget) => {
                // Filter properties array to exclude empty values
                const filteredProperties = widget
                    .getAllProperties()
                    .filter((property) => {
                    var _a, _b, _c, _d;
                    return ((_a = property.getValue()) === null || _a === void 0 ? void 0 : _a.value) !== "" &&
                        ((_b = property.getValue()) === null || _b === void 0 ? void 0 : _b.value) !== null &&
                        ((_c = property.getValue()) === null || _c === void 0 ? void 0 : _c.value) !== "null" &&
                        ((_d = property.getValue()) === null || _d === void 0 ? void 0 : _d.value) !== undefined;
                })
                    .map((property) => ({
                    name: property.getName(),
                    value: property.getValue(false),
                    type: property.getType(),
                    valueList: property.getValueList(),
                    widget: property.getWidget(),
                    isStyleProp: property.getIsStyleProp(),
                    styleProp: property.getStyleProp(),
                    propertyParameterMapping: property.getPropertyParameterMapping(),
                    category: property.getCategory(),
                    subCategory: property.getSubCategory(),
                    isLocked: property.getIsLocked(),
                    isInherited: property.getIsInherited(),
                    id: property.getId(),
                }));
                // Transform the events array
                const transformedEvents = widget.getEvents().map((event) => ({
                    id: event.getId(),
                    event: event.getEvent(),
                    eventHandlerType: event.getEventHandlerType(),
                    eventHandler: event.getEventHandlerId(),
                    dataMapping: event.getDataMapping(false),
                    errorMessage: event.getErrorMessage(),
                }));
                // Recursively create payload for child widgets
                const childWidgets = this.getPayload(widget.getWidgets());
                // Return the transformed widget payload
                return {
                    type: widget.getType(),
                    properties: filteredProperties,
                    events: transformedEvents,
                    widgets: childWidgets,
                    category: widget.getCategory(),
                    dataType: widget.getDataType(),
                    designReferences: widget.getDesignReference(),
                    icon: widget.getIcon(),
                    isUserWidget: widget.getIsUserWidget(),
                    parent: widget.getParent(),
                    validationRules: widget.getValidations(),
                    wrapper: widget.getWrapper(),
                    dataMapping: widget.getDataMapping(),
                    hasParentForm: widget.getHasParentForm(),
                    order: widget.getOrder(),
                    name: widget.getName(),
                    id: widget.getId(),
                    variable: widget.getVariable(),
                    metadata: widget.getMetadata(),
                };
            });
        };
        // Method to delete a widget by id
        this.delete = (id) => __awaiter(this, void 0, void 0, function* () {
            // Function to recursively search for the widget and remove it
            const deleteWidgetRecursively = (widgets) => __awaiter(this, void 0, void 0, function* () {
                for (let i = 0; i < widgets.length; i++) {
                    const widget = widgets[i];
                    // If this widget matches the id, remove it from the array
                    if (widget.getId() === id) {
                        const dependencyGraph = widget
                            .getDependencyGraph()
                            .getItemById(widget.getScreenRef().getId());
                        if (dependencyGraph) {
                            const outgoings = dependencyGraph.getOutgoing();
                            outgoings.forEach((outgoing) => {
                                var _a;
                                const outgoingConnection = outgoing.getConnection();
                                if (outgoing.getType() === "reference" &&
                                    outgoingConnection.getType() === "widget" &&
                                    outgoingConnection.getId() === id) {
                                    if (outgoingConnection.getMeta().property) {
                                        const property = widget.getPropertyById((_a = outgoingConnection === null || outgoingConnection === void 0 ? void 0 : outgoingConnection.getMeta()) === null || _a === void 0 ? void 0 : _a.property);
                                        widget
                                            .getDependencyGraph()
                                            .removePropertyConnectionNode(property);
                                    }
                                    outgoing
                                        .getDataMapping()
                                        .forEach((dtMap) => widget.getScreenRef().removeDataMapping(dtMap.getKey()));
                                }
                                if (outgoing.getType() === "direct" &&
                                    outgoing.getWidget() === id) {
                                    widget.removeEvent(outgoingConnection.getId());
                                }
                            });
                        }
                        widgets.splice(i, 1); // Removes the widget from the array
                        yield widget.getScreenRef().save();
                        return true; // Successfully deleted
                    }
                    // If the widget has child widgets, search through them recursively
                    if (widget.getWidgets() && widget.getWidgets().length > 0) {
                        const deleted = yield deleteWidgetRecursively(widget.getWidgets());
                        if (deleted)
                            return true; // Stop searching if deleted
                    }
                }
                return false; // If not found
            });
            // Start the deletion from the root widgets
            const deleted = yield deleteWidgetRecursively(this.getItems());
            // If no widget was deleted, throw an error
            if (!deleted) {
                throw new Error(`Widget with ID "${id}" not found.`);
            }
            return deleted;
        });
    }
    checkFormWidgetExist() {
        const searchWidget = (widget) => {
            // Base case: if the widget has the matching name or id, return it
            if (widget.getType() === enums_1.ASWidgetTypes.AS_FORM) {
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
        for (const rootWidget of this.getItems()) {
            const foundWidget = searchWidget(rootWidget);
            if (foundWidget) {
                return foundWidget;
            }
        }
        return undefined;
    }
}
exports.ASWidgetList = ASWidgetList;
