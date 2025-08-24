import { ASUtils, ASWorkflow } from ".";
import { ASAppWorkflow } from "./ASAppWorkflow";
import { ASObjectList } from "./ASObjectList";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ASDependencyNode } from "./dependency-graph/ASDependencyGraph";
import { ERROR_MESSAGES, Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";
import { ASStateTypes } from "./main/enums";

export class ASAppWorkflowList extends ASObjectList<ASAppWorkflow> {
  private pageNumber: number = 0;
  private summaryPageNumber: number = 0;
  private pageSize: number;
  private totalRecords: number;

  public isAllRecordsFetched = (): boolean => {
    if (this.totalRecords === 0) {
      return true;
    }

    if (!this.pageNumber || !this.pageSize || !this.totalRecords) {
      return false;
    }

    return this.pageNumber * this.pageSize >= this.totalRecords;
  };

  public isAllSummaryRecordsFetched = (): boolean => {
    if (this.totalRecords === 0) {
      return true;
    }

    if (!this.summaryPageNumber || !this.pageSize || !this.totalRecords) {
      return false;
    }
    return this.summaryPageNumber * this.pageSize >= this.totalRecords;
  };

  public getPageSize = (): number => {
    return this.pageSize;
  };

  public getTotalRecords = (): number => {
    return this.totalRecords;
  };

  public getPageNumber = (): number => {
    return this.pageNumber;
  };

  private incrementPageNumber = (): number => {
    this.pageNumber++;
    return this.pageNumber;
  };

  private incrementSummaryPageNumber = (): number => {
    this.summaryPageNumber++;
    return this.summaryPageNumber;
  };

  public getSummaryPageNumber = (): number => {
    return this.summaryPageNumber;
  };

  public fetchNextAppWorkflows = async (
    summary: boolean = false,
    pageSize: number = 5
  ) => {
    try {
      const appId = AppStudioSDK.getAppManager().getCurrentApp().getId();
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "GET",
        `/apps/${appId}/workflow-mappings?pageSize=${pageSize}&pageNumber=${
          summary
            ? this.incrementSummaryPageNumber()
            : this.incrementPageNumber()
        }`
      );

      const appWorkflowData = data?.data;

      for (const workflowMap of appWorkflowData) {
        AppStudioSDK.setAppState(ASStateTypes.INITIALIZED);
        const { appWorkflowId, name, events } = workflowMap;
        const isAppWorkflowExist = this.isItemExist(appWorkflowId);

        //create ASAppWorkflow instance
        const appWorkflowInstance = isAppWorkflowExist
          ? this.getItemById(appWorkflowId)!
          : new ASAppWorkflow();

        appWorkflowInstance.setState(ASStateTypes.INITIALIZED);
        appWorkflowInstance.setId(appWorkflowId || "");
        appWorkflowInstance.setName(name);
        appWorkflowInstance.setDependencyGraph(
          AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph()
        );
        appWorkflowInstance.getDependencyGraph().addDependencyNode(
          new ASDependencyNode({
            id: appWorkflowInstance.getId(),
            type: "WORKFLOW",
          })
        );
        //   appWorkflowInstance.setWorkflow(workflow);

        //clearing events already in appworkflow instance

        //initialize events in ASAppWorkflow
        if (events && appWorkflowInstance.getEvents().length === 0) {
          for (const eventObj of events) {
            const {
              event,
              eventHandlerType,
              eventHandler,
              errorMessage,
              dataMapping,
              id,
            } = eventObj;
            ASUtils.createMissingInstances(eventHandlerType, eventHandler);

            const eventInstance = appWorkflowInstance.setEvent(
              event,
              eventHandlerType,
              eventHandler,
              id
            );
            eventInstance.setId(id);
            if (dataMapping) {
              for (const key in dataMapping) {
                if (dataMapping.hasOwnProperty(key)) {
                  const valueObject = dataMapping[key];
                  eventInstance.setDataMapping(key, valueObject?.value);
                }
              }
            }
            if (errorMessage) {
              for (const key in errorMessage) {
                if (errorMessage.hasOwnProperty(key)) {
                  eventInstance.setErrorMessage(key, errorMessage[key]);
                }
              }
            }
          }
        }

        appWorkflowInstance.setState(ASStateTypes.PARTIALLY_LOADED);
        if (!isAppWorkflowExist) {
          this.addItem(appWorkflowInstance);
        }
      }

      this.pageSize = pageSize;
      this.totalRecords = data?.paging?.totalRecords;
      if (this.getLength() > 0) {
        await this.bindWorkflowReferences(summary, appWorkflowData);
      }
    } catch (err) {
      throw throwError(err, Error_Name.APP_WF_FETCH_ERR);
    } finally {
      AppStudioSDK.setAppState(ASStateTypes.INITIALIZED);
    }
  };

  private bindWorkflowReferences = async (summary: boolean, data: any) => {
    const currentWorkflowList = AppStudioSDK.getAppManager()
      .getCurrentApp()
      .getWorkflowList();

    const uniqueWorkflows: string[] = [];
    data.forEach((workflowMap: any) => {
      if (!uniqueWorkflows.includes(workflowMap.workflowId)) {
        uniqueWorkflows.push(workflowMap.workflowId);
      }
    });
    const wfPageSize =
      uniqueWorkflows.length > 0 ? uniqueWorkflows.length + 10 : 1;

    if (summary) {
      while (!currentWorkflowList.isAllSummaryRecordsFetched()) {
        await currentWorkflowList.fetchNextWorkflows(wfPageSize, summary);
      }
    } else {
      while (!currentWorkflowList.isAllRecordsFetched()) {
        await currentWorkflowList.fetchNextWorkflows(wfPageSize, summary);
      }
    }

    for (const wfMap of data) {
      const { appWorkflowId, workflowId } = wfMap;
      let workflow;
      const isWorkflowExist = currentWorkflowList.isItemExist(workflowId);
      if (isWorkflowExist) {
        workflow = currentWorkflowList.getItemById(workflowId);
      } else {
        workflow = await new ASWorkflow().fetchWorkflow(workflowId);
      }

      const appWorkflowInstance = this.getItemById(appWorkflowId)!;
      appWorkflowInstance.setWorkflow(workflow!);
      appWorkflowInstance.setState(
        summary ? ASStateTypes.PARTIALLY_LOADED : ASStateTypes.LOADED
      );
    }
  };

  /**
   *
   * @param id workflow mapping id
   */
  public delete = async (id: string) => {
    try {
      const workflowInstance = this.getItemById(id);

      if (!workflowInstance) {
        throw new Error(ERROR_MESSAGES.INCORRECT_WORKFLOW_MAPPING_ID);
      }

      const dependencyGraph = workflowInstance
        .getDependencyGraph()
        .getItemById(id);
      const incomings = dependencyGraph?.getIncoming();
      const isReferencingDependencyExist =
        incomings?.find(
          (incomingNode) => incomingNode.getType() === "reference"
        ) !== undefined;

      if (isReferencingDependencyExist) {
        throw new Error(
          ERROR_MESSAGES.DELETE_ERR_DATA_MAPPING_INCLUDED.replace(
            "${name}",
            workflowInstance?.getName() || ""
          ).replace("${type}", "workflow")
        );
      }

      const client = await AppStudioSDK.getApiClient();
      const payload = workflowInstance
        .getDependencyGraph()
        .getItemById(id)
        ?.getIncoming();
      await client.callApi(
        "POST",
        `/workflows/${id}/delete-dependencies`,
        payload
      );
      // Handle removal
      workflowInstance.getDependencyGraph().removeDependencyNode(id);
      this.deleteItemById(id);
    } catch (err) {
      throwError(err, Error_Name.DELETE_WORKFLOW_ERR);
    }
  };
}
