import { AppStudioSDK, ASUtils, ASWorkflow } from "..";
import { ASObjectList } from "../ASObjectList";
import { Error_Name } from "../error-handler/ErrorConstants";
import { throwError } from "../error-handler/ErrorHandler";
import { ASPaginationOptions } from "../main/types";
import { ASWorkflowInfo } from "./ASWorkflowInfo";

export class ASWorkflowList extends ASObjectList<ASWorkflow> {
  private pageNumber: number = 0;
  private pageSize: number;
  private totalRecords: number;

  public getPageNumber = () => {
    return this.pageNumber;
  };

  public getPageSize = () => {
    return this.pageSize;
  };

  public getTotalRecords = () => {
    return this.totalRecords;
  };

  public fetchNextWorkflows = async (
    paginationOptions: ASPaginationOptions
  ) => {
    try {
      this.clear();
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi("GET", `/workflows`, undefined, {
        pageNumber: paginationOptions.pageNumber,
        pageSize: paginationOptions.pageSize,
        sort: ASUtils.generateSortString(paginationOptions),
        ...(paginationOptions.search || {}),
      });
      const wfList = data?.data;
      const workflowList: ASWorkflow[] = [];
      for await (const workflow of wfList) {
        const workflowInstance = new ASWorkflow();
        workflowInstance.setId(workflow?.id);
        workflowInstance.setName(workflow?.name);
        workflowInstance.setDescription(workflow?.description);
        workflowInstance.setIsAuthorizationWorkflow(
          workflow?.isAuthorizationFlow
        );
        workflowInstance.setLastUpdatedTime(workflow?.updatedAt);
        workflowInstance.setLastSavedTime(workflow?.createdAt);

        const { info } = workflow;
        if (info) {
          const workflowInfo = new ASWorkflowInfo();
          workflowInfo.setTitle(info?.title);
          workflowInfo.setSummary(info?.summary);
          workflowInfo.setDescription(info?.description);
          workflowInfo.setVersion(info?.version);
          workflowInstance.setWorkflowInfo(workflowInfo);
        }

        if (
          workflow?.workflowLibrary &&
          workflow?.workflowLibrary?.length > 0
        ) {
          const libInfo = workflow?.workflowLibrary[0];
          if (libInfo.id && libInfo.title) {
            workflowInstance.setWorkflowLibraryInfo(libInfo.id, libInfo.title);
          }
        }
        workflowList.push(workflowInstance);
      }

      const pagingInfo = data?.paging;
      this.pageSize = pagingInfo?.pageSize;
      this.pageNumber = pagingInfo?.pageNumber;
      this.totalRecords = pagingInfo?.totalRecords;
      this.setItem(workflowList);
    } catch (error) {
      throw throwError(error, Error_Name.FTCH_WRKFL_LST_ERR);
    }
  };
}
