import { ASObjectList } from "./ASObjectList";
import { ASWidget } from "./";
import { ASWidgetTypes } from "./main/enums";

export class ASWidgetList extends ASObjectList<ASWidget> {
  public getRootContainer = (): ASWidget => {
    const rootContainer = this.getItems()[0];
    return rootContainer;
  };

  public isFormWidgetExist = () => {
    return this.checkFormWidgetExist();
  };

  private checkFormWidgetExist(): ASWidget | undefined {
    const searchWidget = (widget: ASWidget): ASWidget | undefined => {
      // Base case: if the widget has the matching name or id, return it
      if (widget.getType() === ASWidgetTypes.AS_FORM) {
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

  public getEventsArray = (widgets: ASWidget[]): ASWidget[] => {
    return widgets.map((widget) => {
      // Ensure you properly include all properties required by ASWidget
      return {
        ...widget, // Spread the existing properties of the widget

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
          : [],
      } as unknown as ASWidget; // Type assertion to ensure the returned object matches ASWidget
    });
  };

  public getPayload = (widgetTree?: ASWidget[]): any => {
    const widgetArr = widgetTree ? widgetTree : this.getItems();
    // Using Promise.all to handle the array of Promises from the map function
    return widgetArr.map((widget: ASWidget) => {
      // Filter properties array to exclude empty values
      const filteredProperties = widget
        .getAllProperties()
        .filter(
          (property) =>
            property.getValue()?.value !== "" &&
            property.getValue()?.value !== null &&
            property.getValue()?.value !== "null" &&
            property.getValue()?.value !== undefined
        )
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
  public delete = async (id: string): Promise<boolean> => {
    // Function to recursively search for the widget and remove it
    const deleteWidgetRecursively = async (
      widgets: ASWidget[]
    ): Promise<boolean> => {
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
              const outgoingConnection = outgoing.getConnection();
              if (
                outgoing.getType() === "reference" &&
                outgoingConnection.getType() === "widget" &&
                outgoingConnection.getId() === id
              ) {
                if (outgoingConnection.getMeta().property) {
                  const property = widget.getPropertyById(
                    outgoingConnection?.getMeta()?.property as string
                  )!;
                  widget
                    .getDependencyGraph()
                    .removePropertyConnectionNode(property);
                }

                outgoing
                  .getDataMapping()
                  .forEach((dtMap) =>
                    widget.getScreenRef().removeDataMapping(dtMap.getKey())
                  );
              }

              if (
                outgoing.getType() === "direct" &&
                outgoing.getWidget() === id
              ) {
                widget.removeEvent(outgoingConnection.getId());
              }
            });
          }
          widgets.splice(i, 1); // Removes the widget from the array
          await widget.getScreenRef().save();
          return true; // Successfully deleted
        }

        // If the widget has child widgets, search through them recursively
        if (widget.getWidgets() && widget.getWidgets().length > 0) {
          const deleted = await deleteWidgetRecursively(widget.getWidgets());
          if (deleted) return true; // Stop searching if deleted
        }
      }
      return false; // If not found
    };

    // Start the deletion from the root widgets
    const deleted = await deleteWidgetRecursively(this.getItems());

    // If no widget was deleted, throw an error
    if (!deleted) {
      throw new Error(`Widget with ID "${id}" not found.`);
    }

    return deleted;
  };
}
