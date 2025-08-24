import { ASObject } from "./ASObject";
import { ASAction, ASActionType } from "./ASAction";
import { ExpressionHandler } from "./ExpressionHandler";
import { v4 as uuidV4 } from "uuid";
import { ASBranch, ASUtils } from ".";

export class ASExpression extends ASObject {
  private statement: string;
  private action: ASAction;
  private parentRef: ASBranch;

  constructor() {
    super();
    this.setId(uuidV4());
  }

  public setStatement = (statement: string) => {
    if (this.getDependencyGraph()) {
      this.getDependencyGraph().removeExpressionConnectionNode(
        this,
        "statement"
      );
    }
    if (ASUtils.isDataMappingEncoded("", statement)) {
      this.statement = statement;
      this.getDependencyGraph() &&
        this.getDependencyGraph().addExpressionReference(
          this.getParentRef().getId(),
          this,
          "statement"
        );
      return;
    }
    const expressionValidator: ExpressionHandler = new ExpressionHandler();
    expressionValidator.validateStatement(statement);
    const encode = ASUtils.encodeDataMapping("", statement, undefined);
    this.statement = encode.dataMap;
    this.getDependencyGraph() &&
      this.getDependencyGraph().addExpressionReference(
        this.getParentRef().getId(),
        this,
        "statement"
      );
  };

  public getStatement = (decode: boolean = true): string => {
    if (decode) {
      return (
        ASUtils.decodeDataMapping("", this.statement, undefined).dataMap ?? ""
      );
    }
    return this.statement;
  };

  public setAction = (
    actionType: ASActionType,
    actionValue: string
  ): ASAction => {
    if (this.getDependencyGraph()) {
      this.getDependencyGraph().removeExpressionConnectionNode(this, "value");
    }

    const actionInstance = new ASAction(actionType, actionValue);
    actionInstance.setParentRef(this);
    this.action = actionInstance;
    this.getDependencyGraph() &&
      this.getDependencyGraph().addExpressionReference(
        this.getParentRef().getId(),
        this,
        "value"
      );
    return actionInstance;
  };

  public getAction = (): ASAction => {
    return this.action;
  };

  public setParentRef = (parentRef: ASBranch) => {
    this.parentRef = parentRef;
  };

  public getParentRef = () => {
    return this.parentRef;
  };
}
