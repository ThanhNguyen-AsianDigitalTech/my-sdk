import { ASObjectList } from "./ASObjectList";
import { ASVariable } from "./ASVariable";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ERROR_MESSAGES } from "./error-handler/ErrorConstants";

export class ASVariableList extends ASObjectList<ASVariable> {
  public delete = async (id: string) => {
    const variable = this.getItemById(id);

    if (!variable) {
      throw new Error(ERROR_MESSAGES.INCORRECT_VARIABLE_ID);
    }

    const dependencyGraph = variable.getDependencyGraph().getItemById(id);
    const incommings = dependencyGraph?.getIncoming();
    const isReferencingDependencyExist =
      incommings?.find(
        (incomingNode) => incomingNode.getType() === "reference"
      ) !== undefined;

    if (isReferencingDependencyExist) {
      throw new Error(
        ERROR_MESSAGES.DELETE_ERR_DATA_MAPPING_INCLUDED.replace(
          "${name}",
          variable?.getName() || ""
        ).replace("${type}", "variable")
      );
    }

    try {
      const client = await AppStudioSDK.getApiClient();
      const payload = variable
        .getDependencyGraph()
        .getItemById(id)
        ?.getIncoming();
      await client.callApi(
        "POST",
        `/variables/${id}/delete-dependencies`,
        payload
      );
      // Handle removal
      variable.getDependencyGraph().removeDependencyNode(id);
      this.deleteItemById(id);
    } catch (err) {
      throw new Error(
        ERROR_MESSAGES.VARIABLE_DELETE_ERROR.replace(
          "${name}",
          variable?.getName() || ""
        )
      );
    }
  };
}
