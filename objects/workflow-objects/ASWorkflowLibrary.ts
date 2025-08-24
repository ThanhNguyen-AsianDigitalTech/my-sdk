import { ASLibrary } from "../ASLibrary";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { ERROR_MESSAGES, Error_Name } from "../error-handler/ErrorConstants";
import { throwError } from "../error-handler/ErrorHandler";
import { ASStateTypes } from "../main/enums";
import { ASOutput } from "./ASOutput";
import { ASWorkflow } from "./ASWorkflow";
import { ASUserInput } from "./ASUserInput";
import { ASWorkflowInfo } from "./ASWorkflowInfo";
import { ASUtils } from "../main/ASUtils";
import { ASPaginationOptions } from "../main/types";

export class ASWorkflowLibrary extends ASLibrary<ASWorkflow> {
  private pageNumber: number = 0;
  private summaryPageNumber: number = 0;
  private pageSize: number;
  private totalRecords: number;

  constructor(libraryName?: string) {
    super();
    if (libraryName) {
      this.setName(libraryName);
    }
  }

  private incrementPageNumber = (): number => {
    this.pageNumber++;
    return this.pageNumber;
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

  private incrementSummaryPageNumber = (): number => {
    this.summaryPageNumber++;
    return this.summaryPageNumber;
  };

  public getSummaryPageNumber = (): number => {
    return this.summaryPageNumber;
  };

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

  public addWorkflow = (name: string, description: string) => {
    const workflow = new ASWorkflow();
    workflow.setName(name);
    workflow.setDescription(description);

    this.addItem(workflow);

    return workflow;
  };

  public getWorkflowServices = () => {
    const services: string[] = [];
    for (const workflow of this.getItems()) {
      const steps = workflow.getWorkflowSteps();
      for (const step of steps) {
        const serviceName = step.getApi().getParent().getName();
        if (!services.includes(serviceName)) {
          services.push(serviceName);
        }
      }
    }
    return services;
  };

  public getWorkflowServicesByName = (workflowName: string) => {
    try {
      const services: string[] = [];
      const workflow = this.getItemByName(workflowName);
      if (workflow) {
        for (const step of workflow.getWorkflowSteps()) {
          const serviceName = step.getApi().getParent().getName();

          if (!services.includes(serviceName)) {
            services.push(serviceName);
          }
        }
      } else {
        throw new Error(`${workflowName} :  ${ERROR_MESSAGES.WRKFL_NT_FND}`);
      }
      return services;
    } catch (err) {
      throw throwError(err, Error_Name.GET_WRKFL_SRVCS_BY_NME_ERR);
    }
  };

  public fetchWorkflowList = async (paginationOptions: ASPaginationOptions) => {
    try {
      this.clear();
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi("GET", `/workflows`, undefined, {
        workflowLibraryId: this.getId() ?? null,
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

  public fetchNextWorkflows = async (
    pageSize: number = 2,
    summary: boolean = false,
    sort?: string
  ): Promise<ASWorkflow[]> => {
    try {
      const appId = AppStudioSDK.getAppManager().getCurrentApp().getId();
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "GET",
        `/apps/${appId}/workflows?pageSize=${pageSize}&pageNumber=${
          summary
            ? this.incrementSummaryPageNumber()
            : this.incrementPageNumber()
        }&sort=${sort}&isPreview=${summary}`
      );
      const workflowIdData = data?.data || [];
      this.pageSize = data?.paging?.pageSize;
      this.totalRecords = data?.paging?.totalRecords;

      if (summary) {
        return this.initializeSummaryWorkflows(workflowIdData);
      }

      return this.fetchWorkflowByIds(workflowIdData);
    } catch (e) {
      throw throwError(e, Error_Name.FTCH_WRKFL_ERR);
    }
  };

  private initializeSummaryWorkflows = (workflows: any[]) => {
    const workflowSummaryArr: ASWorkflow[] = [];
    for (const wf of workflows) {
      const isWorkflowExist = this.isItemExist(wf?.id);
      const workflow = isWorkflowExist
        ? this.getItemById(wf?.id)!
        : new ASWorkflow();
      workflow.setId(wf?.id);
      workflow.setName(wf?.name);
      workflow.setDescription(wf?.description);
      workflow.setLastSavedTime(wf?.createdAt);
      const userInputsArr: ASUserInput[] = [];

      for (const input of wf?.userInputs) {
        const userInput = new ASUserInput();
        userInput.setId(input.id);
        userInput.setName(input?.name);
        userInput.setType(input?.type);
        userInput.setXSchema(input?.xSchema);
        userInput.setValue(input?.value);
        userInputsArr.push(userInput);
      }

      workflow.setInputs(userInputsArr);

      for (const step of wf?.steps) {
        const workflowStep = workflow.addWorkflowStep(step?.stepId);
        workflowStep.setDescription(step?.description);
        workflowStep.setDependsOn(step?.dependsOn);

        const output = step?.output;
        const outputInstance = new ASOutput();
        // outputInstance.setSchema(output?.schema);

        for (const outputPara of output?.parameters) {
          outputInstance.addOutputParameter(
            outputPara?.name,
            outputPara?.in,
            outputPara?.value
            // outputPara?.required
          );
        }
        workflowStep.setOutput(outputInstance);
      }
      workflow.setState(ASStateTypes.PARTIALLY_LOADED);
      this.addItem(workflow);
      workflowSummaryArr.push(workflow);
    }
    return workflowSummaryArr;
  };

  public fetchWorkflowByIds = async (
    workflowIdData: any[]
  ): Promise<ASWorkflow[]> => {
    const workflowArr: ASWorkflow[] = [];

    for (const wfId of workflowIdData) {
      const isWorkflowExist = this.isItemExist(wfId.id);
      if (isWorkflowExist) {
        const workflow = this.getItemById(wfId.id);
        await workflow?.fetchWorkflow();
        workflow?.setState(ASStateTypes.LOADED);
      } else {
        const workflow = new ASWorkflow();
        await workflow.fetchWorkflow(wfId.id);
        workflow.setState(ASStateTypes.LOADED);
        this.addItem(workflow);
      }
    }

    return workflowArr;
  };

  public getPayload = () => {
    const payload = {
      id: this.getId(),
      title: this.getName(),
      summary: this.getVersion(),
      version: this.getSummary(),
    };

    return payload;
  };

  public async save() {
    try {
      const client = await AppStudioSDK.getApiClient();

      // If no ID is set, check if library exists by name first
      if (!this.getId() && this.getName()) {
        const existingLibraryId = await this.findExistingWorkflowLibrary(
          this.getName()
        );
        if (existingLibraryId) {
          this.setId(existingLibraryId);
        }
      }

      if (!this.getId()) {
        const { data } = await client.callApi(
          "POST",
          `/workflow-libraries`,
          this.getPayload()
        );

        this.setId(data?.id);
      }

      const workflowList = Array.from(this);
      for (let i = workflowList.length - 1; i >= 0; i--) {
        const workflow = workflowList[i];

        if (!workflow.getId()) {
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          const safeStringify = require("json-stringify-safe");
          const payload = {
            data: {
              ...workflow.getPayload(),
            },
            workflowLibraryId: this.getId(),
          };
          const safePayload = await safeStringify(payload);
          const { data } = await client.callApi(
            "POST",
            `/workflows/import`,
            JSON.parse(safePayload)
          );

          workflow.setWorkflowLibraryInfo(this.getId(), this.getName());
          workflow.setId(data?.data?.id);
        }
      }
    } catch (err) {
      throw err;
    }
  }

  private async findExistingWorkflowLibrary(
    libraryName: string
  ): Promise<string | null> {
    try {
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "GET",
        `/workflow-libraries`,
        undefined,
        { name: libraryName }
      );

      const existingLibrary = data?.data?.[0];
      return existingLibrary?.id || null; // Return null instead of empty string
    } catch (error) {
      // Log the error but don't throw - allow creation of new library
      console.warn(
        `Failed to search for existing library "${libraryName}":`,
        error
      );
      return null;
    }
  }

  public rollbackFailedWorkflows() {
    const validWorkflows = this.getItems().filter((workflow) =>
      workflow.getId()
    );
    this.setItem(validWorkflows);
  }
}
