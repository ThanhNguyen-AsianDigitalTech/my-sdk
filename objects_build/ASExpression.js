"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASExpression = void 0;
const ASObject_1 = require("./ASObject");
const ASAction_1 = require("./ASAction");
const ExpressionHandler_1 = require("./ExpressionHandler");
const uuid_1 = require("uuid");
const _1 = require(".");
class ASExpression extends ASObject_1.ASObject {
    constructor() {
        super();
        this.setStatement = (statement) => {
            if (this.getDependencyGraph()) {
                this.getDependencyGraph().removeExpressionConnectionNode(this, "statement");
            }
            if (_1.ASUtils.isDataMappingEncoded("", statement)) {
                this.statement = statement;
                this.getDependencyGraph() &&
                    this.getDependencyGraph().addExpressionReference(this.getParentRef().getId(), this, "statement");
                return;
            }
            const expressionValidator = new ExpressionHandler_1.ExpressionHandler();
            expressionValidator.validateStatement(statement);
            const encode = _1.ASUtils.encodeDataMapping("", statement, undefined);
            this.statement = encode.dataMap;
            this.getDependencyGraph() &&
                this.getDependencyGraph().addExpressionReference(this.getParentRef().getId(), this, "statement");
        };
        this.getStatement = (decode = true) => {
            var _a;
            if (decode) {
                return ((_a = _1.ASUtils.decodeDataMapping("", this.statement, undefined).dataMap) !== null && _a !== void 0 ? _a : "");
            }
            return this.statement;
        };
        this.setAction = (actionType, actionValue) => {
            if (this.getDependencyGraph()) {
                this.getDependencyGraph().removeExpressionConnectionNode(this, "value");
            }
            const actionInstance = new ASAction_1.ASAction(actionType, actionValue);
            actionInstance.setParentRef(this);
            this.action = actionInstance;
            this.getDependencyGraph() &&
                this.getDependencyGraph().addExpressionReference(this.getParentRef().getId(), this, "value");
            return actionInstance;
        };
        this.getAction = () => {
            return this.action;
        };
        this.setParentRef = (parentRef) => {
            this.parentRef = parentRef;
        };
        this.getParentRef = () => {
            return this.parentRef;
        };
        this.setId((0, uuid_1.v4)());
    }
}
exports.ASExpression = ASExpression;
