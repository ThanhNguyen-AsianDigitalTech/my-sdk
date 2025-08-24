"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASWorkflowStep = void 0;
const ASObjectList_1 = require("../ASObjectList");
const ASParameter_1 = require("./ASParameter");
const ASWorkflowAction_1 = require("./ASWorkflowAction");
const ASWorkflowCriteria_1 = require("./ASWorkflowCriteria");
const ASWorkflowFailureAction_1 = require("./ASWorkflowFailureAction");
class ASWorkflowStep {
    constructor() {
        this.onSuccess = new ASObjectList_1.ASObjectList();
        this.parameters = [];
        this.onFailure = new ASObjectList_1.ASObjectList();
        this.successCriteria = new ASObjectList_1.ASObjectList();
        this.getStepId = () => {
            return this.stepId;
        };
        this.setStepId = (id) => {
            this.stepId = id;
        };
        this.getDescription = () => {
            return this.description;
        };
        this.setDescription = (description) => {
            this.description = description;
        };
        this.setApi = (api) => {
            this.api = api;
        };
        this.getApi = () => {
            return this.api;
        };
        this.getOnSuccess = () => {
            return this.onSuccess;
        };
        this.getOnFailure = () => {
            return this.onFailure;
        };
        this.getServiceName = () => { };
        this.addWorkflowAction = (type, actionType, stepId) => {
            const workflowAction = type === "FAILURE_ACTION"
                ? new ASWorkflowFailureAction_1.ASWorkflowFailureAction()
                : new ASWorkflowAction_1.ASWorkflowAction();
            workflowAction.setType(actionType);
            workflowAction.setStepId(stepId);
            switch (type) {
                case "SUCCESS_ACTION":
                    this.onSuccess.addItem(workflowAction);
                    break;
                case "FAILURE_ACTION":
                    if (workflowAction instanceof ASWorkflowFailureAction_1.ASWorkflowFailureAction)
                        this.onFailure.addItem(workflowAction);
                    break;
            }
            return workflowAction;
        };
        this.setDependsOn = (dependsOn) => {
            this.dependsOn = dependsOn;
        };
        this.getDependsOn = () => {
            return this.dependsOn;
        };
        this.addInputParameter = (name, type, value) => {
            const parameter = new ASParameter_1.ASParameter();
            parameter.setName(name);
            parameter.setIn(type);
            parameter.setValue(value);
            this.parameters.push(parameter);
            return parameter;
        };
        this.getParameters = () => {
            return this.parameters;
        };
        this.getParametersByInType = (type) => {
            const filteredParameters = this.parameters.filter((parameter) => parameter.getInType() === type);
            return filteredParameters;
        };
        this.getOutput = () => {
            return this.output;
        };
        this.setOutput = (output) => {
            this.output = output;
        };
        this.getParameterBySchemaProperty = (propertyName) => {
            const parameter = this.parameters.find((parameter) => parameter.getName() === propertyName);
            if (parameter) {
                return parameter.getValue();
            }
            else {
                return null;
            }
        };
        this.getSuccessCriteria = () => {
            return this.successCriteria;
        };
        this.addSuccessCriteria = (condition, context, type) => {
            const criteria = new ASWorkflowCriteria_1.ASWorkflowCriteria();
            criteria.setCondition(condition);
            if (context)
                criteria.setContext(context);
            if (type)
                criteria.setType(type);
            this.successCriteria.addItem(criteria);
            return criteria;
        };
    }
}
exports.ASWorkflowStep = ASWorkflowStep;
