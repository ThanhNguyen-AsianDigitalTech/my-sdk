import { ASWorkflowLibrary } from "./ASWorkflowLibrary";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { throwError } from "../error-handler/ErrorHandler";
import { ASObjectList } from "../ASObjectList";
import { Error_Name } from "../error-handler/ErrorConstants";

export class ASWorkflowLibraryList extends ASObjectList<ASWorkflowLibrary>{

  public fetchWorkflowLibraryList = async () => {
    try {
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi("GET", `/workflow-libraries`);

      const wfLibs = data?.data;
      this.clear();
      for await (const library of wfLibs) {
        const wfLibraryInstance = new ASWorkflowLibrary();
        wfLibraryInstance.setId(library.id);
        wfLibraryInstance.setName(library.title);
        wfLibraryInstance.setSummary(library.summary);
        wfLibraryInstance.setVersion(library.version);

        this.addItem(wfLibraryInstance)
      }
    } catch (e) {
      throw throwError(e, Error_Name.FTCH_WRKFL_LIB_LST_ERR);
    }
  };

  public createWorkflowLibrary = async (title: string, summary?: string, version?: string) => {
    try{
      const payload = {
        title: title,
        summary: summary,
        version: version,
      }

      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "POST",
        `/workflow-libraries`,
        payload
      );
      const workflowLibrary = new ASWorkflowLibrary(data?.title);
      workflowLibrary.setId(data?.id);
      workflowLibrary.setVersion(data?.version);
      workflowLibrary.setSummary(data?.summary);
      this.addItem(workflowLibrary);
    }catch(err){
      throw throwError(err, Error_Name.WORKFL_LIB_CREATE_ERR);
    }
  }

  public getDefaultWorkflowLibraryList = () => {};

  public addWorkflowLibrary = (workflowLibrary: ASWorkflowLibrary) => {
    this.addItem(workflowLibrary)
  };

  public search = async () => {};
}
