/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
import { ASUtils } from ".";
import { ASAction } from "./ASAction";
import { ASAppWorkflow } from "./ASAppWorkflow";
import { ASBottomTabNavigator } from "./ASBottomTabNavigator";
import { ASBranch } from "./ASBranch";
import { ASEvent } from "./ASEvent";
import { ASExpression } from "./ASExpression";
import { ASScreen } from "./ASScreen";
import { ASVariable } from "./ASVariable";
import { ASWidget } from "./ASWidget";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ASApp } from "./main/ASApp";

export class ASTransactions {
  constructor(type: string) {
    this.type = type;
  }

  private type: string;
  private deleteSnapshots: Map<
    string,
    {
      entity: ASEvent | ASExpression | "tabs";
      parent:
        | ASBranch
        | ASAppWorkflow
        | ASScreen
        | ASVariable
        | ASApp
        | ASBottomTabNavigator;
      action: () => void;
      committed: boolean;
      widget?: ASWidget;
    }
  > = new Map();
  private errorSnapshots: Map<string, { entity: any; location: string }> =
    new Map();
  private committed = false;

  public addTransaction(
    key: string,
    entity: ASEvent | ASExpression | "tabs",
    parent:
      | ASBranch
      | ASAppWorkflow
      | ASScreen
      | ASVariable
      | ASBottomTabNavigator,
    action: () => void,
    widget?: ASWidget
  ) {
    this.deleteSnapshots.set(key, {
      entity,
      parent,
      action,
      committed: false,
      widget,
    });
  }

  public addErrorTransaction(
    key: string,
    instance: ASEvent | ASAction | ASScreen | ASWidget,
    location: string
  ) {
    this.errorSnapshots.set(key, { entity: instance, location });
  }

  public async commit() {
    //delete all things in snapshots
    try {
      if (this.errorSnapshots.size > 0) {
        const locations = Array.from(this.errorSnapshots.values()).map(
          (snapshot) => snapshot.location
        );

        const errorMessage = `Cannot delete the given ${
          this.type
        }, because there ${locations.length === 1 ? "is" : "are"} ${
          locations.length
        } dependent reference${
          locations.length > 1 ? "s" : ""
        } in: ${locations.join(", ")}.`;
        throw new Error(errorMessage);
      }
      for (const [key, snapshot] of this.deleteSnapshots) {
        if (!snapshot.committed) {
          try {
            snapshot.action(); // trigger delete actions
            snapshot.committed = true; // update as committed

            if (
              snapshot.parent instanceof ASAppWorkflow ||
              snapshot.parent instanceof ASScreen
            ) {
              await snapshot.parent.save();
            }

            if (
              snapshot.parent instanceof ASBranch ||
              snapshot.parent instanceof ASVariable ||
              snapshot.parent instanceof ASBottomTabNavigator
            ) {
              await AppStudioSDK.getAppManager().getCurrentApp().save();
            }

            //needs use correct instance to trigger save method in here
          } catch (err) {
            console.error(`Failed to process snapshot for key: ${key}`, err);
          }
        }
      }
    } catch (err) {
      throw err;
    }
  }

  public async rollback() {
    console.log("triggered rollback...");
    try {
      for (const [key, snapshot] of this.deleteSnapshots) {
        if (snapshot.committed) {
          try {
            if (snapshot.parent instanceof ASAppWorkflow) {
              let event: ASEvent | undefined;
              if (snapshot.entity instanceof ASEvent) {
                event = snapshot.entity; // Now TypeScript knows `snapshot.entity` is of type `ASEvent`
              }
              // eslint-disable-next-line @typescript-eslint/no-non-null-asserted-optional-chain
              const eventInstance = snapshot.parent.setEvent(
                event?.getEvent()!,
                event?.getEventHandlerType()!,
                event?.getEventHandlerName()!
              );
              // eslint-disable-next-line @typescript-eslint/no-non-null-asserted-optional-chain
              eventInstance.setId(event?.getId()!);

              await snapshot.parent.save();
            }

            if (snapshot.parent instanceof ASScreen) {
              if (!snapshot.widget) {
                let event: ASEvent | undefined;
                if (snapshot.entity instanceof ASEvent) {
                  event = snapshot.entity; // Now TypeScript knows `snapshot.entity` is of type `ASEvent`
                }

                const eventInstance = snapshot.parent.setEvent(
                  event?.getEvent()!,
                  event?.getEventHandlerType()!,
                  event?.getEventHandlerName()!
                );
                eventInstance.setId(event?.getId()!);
                await snapshot.parent.save();
              } else {
                let event: ASEvent | undefined;
                if (snapshot.entity instanceof ASEvent) {
                  event = snapshot.entity;
                }

                const eventInstance = snapshot.widget.setEvent(
                  event?.getEvent()!,
                  event?.getEventHandlerType()!,
                  event?.getEventHandlerName()!
                );
                eventInstance.setId(event?.getId()!);
                await snapshot.parent.save();
              }
            }

            if (snapshot.parent instanceof ASBranch) {
              let expression;
              if (snapshot.entity instanceof ASExpression) {
                expression = snapshot.entity;
              }

              expression?.getAction().getType() &&
                expression?.getAction().getValue() &&
                ASUtils.createMissingInstances(
                  expression?.getAction().getType(),
                  expression?.getAction().getValue()
                );
              snapshot.parent.addExpression(
                expression?.getStatement()!,
                expression?.getAction().getType()!,
                expression?.getAction().getValue()!
              );

              await AppStudioSDK.getAppManager().getCurrentApp().save();
            }
          } catch (err) {
            console.error(
              `Failed to process rollback snapshot for key: ${key}`,
              err
            );
          }
        }
      }
    } catch (err) {
      throw err;
    }
    //put back original instances
  }
}
