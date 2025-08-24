import { ASAction, ASActionType } from "./ASAction";
import { ASExpression } from "./ASExpression";
import { ASObject } from "./ASObject";
import { throwError } from "./error-handler/ErrorHandler";
import { Error_Name } from "./error-handler/ErrorConstants";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ASObjectList } from "./ASObjectList";
import { ASStateTypes } from "./main/enums";

export class ASBranch extends ASObject {
  private isFunction: boolean;
  private functionName: string;
  private expressions: ASObjectList<ASExpression> = new ASObjectList();

  public setIsFunction = (isFunc: boolean) => {
    this.isFunction = isFunc;
  };

  public getIsFunction = (): boolean => {
    return this.isFunction;
  };

  public setFunctionName = (funcName: string) => {
    this.functionName = funcName;
  };

  public getFunctionName = (): string => {
    return this.functionName;
  };

  public addExpression = (
    statement: string,
    actionHandlerType: ASActionType,
    handler: string
  ): ASAction => {
    // Validate screen availability if the action type is SCREEN
    // Not validate when branch state is in INITIALIZED
    if (
      this.getState() !== ASStateTypes.INITIALIZED &&
      this.getState() !== ASStateTypes.PARTIALLY_LOADED
    ) {
      if (actionHandlerType === "SCREEN") {
        const screenExists = this.validateScreenAvailability(handler);
        if (!screenExists) {
          throwError(
            new Error(
              `The specified screen '${handler}' is not available. Please ensure the screen exists before adding an expression.`
            ),
            Error_Name.ADD_EXPR_ERR
          );
        }
      }

      // Validate workflow availability if the action type is WORKFLOW
      if (actionHandlerType === "WORKFLOW") {
        const workflowExists = this.validateWorkflowAvailability(handler);
        if (!workflowExists) {
          throwError(
            new Error(
              `The specified workflow '${handler}' is not available. Please ensure the workflow exists before adding an expression.`
            ),
            Error_Name.ADD_EXPR_ERR
          );
        }
      }
    }

    const exp = new ASExpression();
    exp.setDependencyGraph(this.getDependencyGraph());
    exp.setParentRef(this);
    exp.setStatement(statement);
    exp.setAction(actionHandlerType, handler);
    exp.setDependencyGraph(this.getDependencyGraph());
    this.expressions.addItem(exp);
    return exp.getAction();
  };

  private validateScreenAvailability(screenName: string): boolean {
    const screenList = AppStudioSDK.getAppManager()
      .getCurrentApp()
      .getScreenList()
      .getItemByName(screenName);
    return screenList !== undefined;
  }

  private validateWorkflowAvailability(workflowName: string): boolean {
    const workflow = AppStudioSDK.getAppManager()
      .getCurrentApp()
      .getWorkflowMappingList()
      .getItemByName(workflowName);
    return workflow !== undefined;
  }

  public setExpressions = (expressions: ASExpression[]) => {
    this.expressions.clear();
    for (const expression of expressions) {
      this.expressions.addItem(expression);
    }
  };

  public getexpressions = (): ASExpression[] => {
    return Array.from(this.expressions);
  };

  public removeExpression = (id: string) => {
    const expression = this.expressions.getItemById(id);
    expression &&
      this.getDependencyGraph().removeExpressionConnectionNode(expression);
    this.expressions.deleteItemById(id);
  };

  public getPayload() {
    return {
      id: this.id,
      isFunction: this.isFunction,
      functionName: this.functionName,
      expressions: Array.from(this.expressions).map((e) => ({
        id: e.getId(),
        statement: e.getStatement(false),
        action: {
          type: e.getAction().getType(),
          value: e.getAction().getValue(false),
          dataMapping: e.getAction().getDataMapping(false),
        },
      })),
      name: this.name,
    };
  }

  public async save() {
    const client = await AppStudioSDK.getApiClient();
    const payload = this.getPayload();
    try {
      await client.callApi("PUT", `/branches/${this.getId()}`, payload);
    } catch (err) {
      throw throwError(err, Error_Name.SAVE_BRNCH_ERR);
    }
  }
}
