"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASWorkflowAction = void 0;
const ASWorkflowCriteria_1 = require("./ASWorkflowCriteria");
class ASWorkflowAction {
    constructor() {
        this.criteria = [];
        this.setName = (name) => {
            this.name = name;
        };
        this.getName = () => {
            return this.name;
        };
        this.setType = (type) => {
            this.type = type;
        };
        this.getType = () => {
            return this.type;
        };
        this.setStepId = (stepId) => {
            this.stepId = stepId;
        };
        this.getStepId = () => {
            return this.stepId;
        };
        this.setCriteria = (criteria) => {
            this.criteria = criteria;
        };
        this.addCriteria = (context, condition, type) => {
            const criteria = new ASWorkflowCriteria_1.ASWorkflowCriteria();
            criteria.setContext(context);
            criteria.setCondition(condition);
            if (type) {
                criteria.setType(type);
            }
            this.criteria.push(criteria);
            return criteria;
        };
        this.getCriteria = () => {
            return this.criteria;
        };
    }
}
exports.ASWorkflowAction = ASWorkflowAction;
