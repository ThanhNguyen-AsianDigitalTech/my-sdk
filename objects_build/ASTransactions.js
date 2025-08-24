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
exports.ASTransactions = void 0;
/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
const _1 = require(".");
const ASAppWorkflow_1 = require("./ASAppWorkflow");
const ASBottomTabNavigator_1 = require("./ASBottomTabNavigator");
const ASBranch_1 = require("./ASBranch");
const ASEvent_1 = require("./ASEvent");
const ASExpression_1 = require("./ASExpression");
const ASScreen_1 = require("./ASScreen");
const ASVariable_1 = require("./ASVariable");
const AppStudioSDK_1 = require("./axios-config/AppStudioSDK");
class ASTransactions {
    constructor(type) {
        this.deleteSnapshots = new Map();
        this.errorSnapshots = new Map();
        this.committed = false;
        this.type = type;
    }
    addTransaction(key, entity, parent, action, widget) {
        this.deleteSnapshots.set(key, {
            entity,
            parent,
            action,
            committed: false,
            widget,
        });
    }
    addErrorTransaction(key, instance, location) {
        this.errorSnapshots.set(key, { entity: instance, location });
    }
    commit() {
        return __awaiter(this, void 0, void 0, function* () {
            //delete all things in snapshots
            try {
                if (this.errorSnapshots.size > 0) {
                    const locations = Array.from(this.errorSnapshots.values()).map((snapshot) => snapshot.location);
                    const errorMessage = `Cannot delete the given ${this.type}, because there ${locations.length === 1 ? "is" : "are"} ${locations.length} dependent reference${locations.length > 1 ? "s" : ""} in: ${locations.join(", ")}.`;
                    throw new Error(errorMessage);
                }
                for (const [key, snapshot] of this.deleteSnapshots) {
                    if (!snapshot.committed) {
                        try {
                            snapshot.action(); // trigger delete actions
                            snapshot.committed = true; // update as committed
                            if (snapshot.parent instanceof ASAppWorkflow_1.ASAppWorkflow ||
                                snapshot.parent instanceof ASScreen_1.ASScreen) {
                                yield snapshot.parent.save();
                            }
                            if (snapshot.parent instanceof ASBranch_1.ASBranch ||
                                snapshot.parent instanceof ASVariable_1.ASVariable ||
                                snapshot.parent instanceof ASBottomTabNavigator_1.ASBottomTabNavigator) {
                                yield AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().save();
                            }
                            //needs use correct instance to trigger save method in here
                        }
                        catch (err) {
                            console.error(`Failed to process snapshot for key: ${key}`, err);
                        }
                    }
                }
            }
            catch (err) {
                throw err;
            }
        });
    }
    rollback() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log("triggered rollback...");
            try {
                for (const [key, snapshot] of this.deleteSnapshots) {
                    if (snapshot.committed) {
                        try {
                            if (snapshot.parent instanceof ASAppWorkflow_1.ASAppWorkflow) {
                                let event;
                                if (snapshot.entity instanceof ASEvent_1.ASEvent) {
                                    event = snapshot.entity; // Now TypeScript knows `snapshot.entity` is of type `ASEvent`
                                }
                                // eslint-disable-next-line @typescript-eslint/no-non-null-asserted-optional-chain
                                const eventInstance = snapshot.parent.setEvent(event === null || event === void 0 ? void 0 : event.getEvent(), event === null || event === void 0 ? void 0 : event.getEventHandlerType(), event === null || event === void 0 ? void 0 : event.getEventHandlerName());
                                // eslint-disable-next-line @typescript-eslint/no-non-null-asserted-optional-chain
                                eventInstance.setId(event === null || event === void 0 ? void 0 : event.getId());
                                yield snapshot.parent.save();
                            }
                            if (snapshot.parent instanceof ASScreen_1.ASScreen) {
                                if (!snapshot.widget) {
                                    let event;
                                    if (snapshot.entity instanceof ASEvent_1.ASEvent) {
                                        event = snapshot.entity; // Now TypeScript knows `snapshot.entity` is of type `ASEvent`
                                    }
                                    const eventInstance = snapshot.parent.setEvent(event === null || event === void 0 ? void 0 : event.getEvent(), event === null || event === void 0 ? void 0 : event.getEventHandlerType(), event === null || event === void 0 ? void 0 : event.getEventHandlerName());
                                    eventInstance.setId(event === null || event === void 0 ? void 0 : event.getId());
                                    yield snapshot.parent.save();
                                }
                                else {
                                    let event;
                                    if (snapshot.entity instanceof ASEvent_1.ASEvent) {
                                        event = snapshot.entity;
                                    }
                                    const eventInstance = snapshot.widget.setEvent(event === null || event === void 0 ? void 0 : event.getEvent(), event === null || event === void 0 ? void 0 : event.getEventHandlerType(), event === null || event === void 0 ? void 0 : event.getEventHandlerName());
                                    eventInstance.setId(event === null || event === void 0 ? void 0 : event.getId());
                                    yield snapshot.parent.save();
                                }
                            }
                            if (snapshot.parent instanceof ASBranch_1.ASBranch) {
                                let expression;
                                if (snapshot.entity instanceof ASExpression_1.ASExpression) {
                                    expression = snapshot.entity;
                                }
                                (expression === null || expression === void 0 ? void 0 : expression.getAction().getType()) &&
                                    (expression === null || expression === void 0 ? void 0 : expression.getAction().getValue()) &&
                                    _1.ASUtils.createMissingInstances(expression === null || expression === void 0 ? void 0 : expression.getAction().getType(), expression === null || expression === void 0 ? void 0 : expression.getAction().getValue());
                                snapshot.parent.addExpression(expression === null || expression === void 0 ? void 0 : expression.getStatement(), expression === null || expression === void 0 ? void 0 : expression.getAction().getType(), expression === null || expression === void 0 ? void 0 : expression.getAction().getValue());
                                yield AppStudioSDK_1.AppStudioSDK.getAppManager().getCurrentApp().save();
                            }
                        }
                        catch (err) {
                            console.error(`Failed to process rollback snapshot for key: ${key}`, err);
                        }
                    }
                }
            }
            catch (err) {
                throw err;
            }
            //put back original instances
        });
    }
}
exports.ASTransactions = ASTransactions;
