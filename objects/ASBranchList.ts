import { ASUtils } from ".";
import { ASBranch } from "./ASBranch";
import { ASExpression } from "./ASExpression";
import { ASObjectList } from "./ASObjectList";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ASDependencyNode } from "./dependency-graph/ASDependencyGraph";
import { ERROR_MESSAGES, Error_Name } from "./error-handler/ErrorConstants";
import { throwError } from "./error-handler/ErrorHandler";
import { ASStateTypes } from "./main/enums";

export class ASBranchList extends ASObjectList<ASBranch> {
  private pageNumber: number = 0;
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

  public addBranch = (
    branchName: string,
    isFunction: boolean,
    functionName?: string
  ): ASBranch => {
    try {
      if (this.isItemExist(branchName)) {
        throw new Error(
          ERROR_MESSAGES.DPLCTE_BRNCH_NME.replace("${name}", branchName)
        );
      }

      if (isFunction) {
        throwError(
          new Error(
            ` The requested function "isFunction" implementation is not available.`
          ),
          Error_Name.ADD_BRNCH_ERR
        );
      }

      const branch = new ASBranch();
      branch.setName(branchName);
      branch.setIsFunction(isFunction);

      if (isFunction && !functionName) {
        throw new Error(
          `${branchName} :  ${ERROR_MESSAGES.BRNCH_FUNCTION_EMPTY}`
        );
      }

      if (isFunction && functionName) {
        branch.setFunctionName(functionName);
      }
      this.addItem(branch);
      return branch;
    } catch (err) {
      throw throwError(err, Error_Name.ADD_BRNCH_ERR);
    }
  };

  public fetchNextBranches = async (
    pageSize: number = 2
  ): Promise<ASBranch[]> => {
    try {
      const appId = AppStudioSDK.getAppManager().getCurrentApp().getId();
      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "GET",
        `/apps/${appId}/branches?pageSize=${pageSize}&pageNumber=${this.incrementPageNumber()}`
      );

      const branchData = data?.data;
      this.pageSize = pageSize;
      this.totalRecords = data?.paging?.totalRecords;
      const branchesArr: ASBranch[] = [];

      for (const branch of branchData) {
        const { name, isFunction, functionName, expressions, id } = branch;

        const isBranchExist = this.isItemExist(id);

        const asBranch = isBranchExist ? this.getItemById(id)! : new ASBranch();
        asBranch.setState(ASStateTypes.INITIALIZED);
        asBranch.setName(name);
        asBranch.setIsFunction(isFunction);
        asBranch.setId(branch?.id);
        asBranch.setDependencyGraph(
          AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph()
        );

        asBranch.getDependencyGraph().addDependencyNode(
          new ASDependencyNode({
            id: asBranch.getId(),
            type: "BRANCH",
          })
        );
        if (isFunction) {
          asBranch.setFunctionName(functionName);
        }

        const expressionsList: ASExpression[] = [];
        if (expressions && expressions?.length > 0) {
          for (const exp of expressions) {
            const { statement, action, id } = exp;

            const expressionInstance = new ASExpression();
            expressionInstance.setParentRef(asBranch);
            expressionInstance.setDependencyGraph(
              AppStudioSDK.getAppManager().getCurrentApp().getDependencyGraph()
            );
            expressionInstance.setId(id);
            expressionInstance.setStatement(statement);

            ASUtils.createMissingInstances(action?.type, action?.value);

            const actionInstance = expressionInstance.setAction(
              action?.type,
              action?.value
            );

            for (const mapKey in action?.dataMapping) {
              if (action.dataMapping.hasOwnProperty(mapKey)) {
                actionInstance.setDataMapping(
                  mapKey,
                  action.dataMapping[mapKey]?.value
                );
              }
            }
            expressionsList.push(expressionInstance);
          }
        }

        asBranch.setExpressions(expressionsList);

        asBranch.setState(ASStateTypes.LOADED);
        if (!isBranchExist) {
          this.addItem(asBranch);
        }
        branchesArr.push(asBranch);
      }
      return branchesArr;
    } catch (e) {
      throw throwError(e, Error_Name.FTCH_BRNCH);
    }
  };

  public getBranchByExpression = () => {};

  public delete = async (id: string) => {
    const branchInstance = this.getItemById(id);

    if (!branchInstance) {
      throw new Error(ERROR_MESSAGES.INCORRECT_VARIABLE_ID);
    }

    const dependencyGraph = branchInstance.getDependencyGraph().getItemById(id);
    const incommings = dependencyGraph?.getIncoming();
    const isReferencingDependencyExist =
      incommings?.find(
        (incomingNode) => incomingNode.getType() === "reference"
      ) !== undefined;

    if (isReferencingDependencyExist) {
      throw new Error(
        ERROR_MESSAGES.DELETE_ERR_DATA_MAPPING_INCLUDED.replace(
          "${name}",
          branchInstance?.getName() || ""
        ).replace("${type}", "branch")
      );
    }

    try {
      const client = await AppStudioSDK.getApiClient();
      const payload = branchInstance
        .getDependencyGraph()
        .getItemById(id)
        ?.getIncoming();
      await client.callApi(
        "POST",
        `/branches/${id}/delete-dependencies`,
        payload
      );
      // Handle removal
      branchInstance.getDependencyGraph().removeDependencyNode(id);
      this.deleteItemById(id);
    } catch (err) {
      throw new Error(
        ERROR_MESSAGES.BRANCH_DELETE_ERROR.replace(
          "${name}",
          branchInstance?.getName() || ""
        )
      );
    }
  };
}
