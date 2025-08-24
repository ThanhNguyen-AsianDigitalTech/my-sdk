import { ASUserJourney } from "./ASUserJourney";
import { ASUserJourneyNode } from "./ASUserJourneyNode";
import { AppStudioSDK } from "./axios-config/AppStudioSDK";
import { ASLibrary } from "./ASLibrary";
import { throwError } from "./error-handler/ErrorHandler";
import { Error_Name } from "./error-handler/ErrorConstants";
import { ASPaginationOptions } from "./main/types";
import { ASUtils } from ".";

export class ASUserJourneyLibrary extends ASLibrary<ASUserJourney> {
  private pageNumber: number = 0;
  private pageSize: number;
  private totalRecords: number;

  public getPageSize = (): number => {
    return this.pageSize;
  };

  public getTotalRecords = (): number => {
    return this.totalRecords;
  };

  public getPageNumber = (): number => {
    return this.pageNumber;
  };

  public async addUserJourney(
    userJourneyName: string,
    screenListId: string[],
    isPublic: boolean = true
  ) {
    try {
      const currentAsApp = AppStudioSDK.getAppManager().getCurrentApp();
      const firstScreen = currentAsApp
        .getScreenList()
        .getItemById(screenListId[0]);
      const appId = AppStudioSDK.getAppManager().getCurrentApp().getId();

      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "POST",
        `/apps/${appId}/user-journey/create`,
        {
          userjourneyName: userJourneyName,
          screenIds: screenListId,
          entryPoint: { name: firstScreen?.getName(), type: "SCREEN" },
          // public: isPublic
        }
      );

      const responseData = data?.data?.newUserJourney?.data;
      const userJourneyInstance = new ASUserJourney();
      userJourneyInstance.setName(userJourneyName);
      userJourneyInstance.setId(responseData?.id);
      userJourneyInstance.setDescription(responseData?.description);
      userJourneyInstance.setLastSavedTime(responseData?.createdAt);
      userJourneyInstance.setLastUpdatedTime(responseData?.updatedAt);

      this.addItem(userJourneyInstance);
      await currentAsApp.getAppUserJourneys();

      // return userJourneyInstance;
    } catch (error) {
      throw throwError(error, Error_Name.ADD_UJ_ERR)
    }
  }

  public async fetchNextUserJourney(paginationOptions: ASPaginationOptions) {
    try {
      const fetchPage = async (page: number) => {
        const client = await AppStudioSDK.getApiClient();
        const { data } = await client.callApi(
          "GET",
          "/user-journey",
          undefined,
          {
            pageSize: paginationOptions.pageSize,
            pageNumber: page,
            sort: ASUtils.generateSortString(paginationOptions),
            ...(paginationOptions.search || {})
          }
        );

        const userJourneys = data?.data;

        // initialize user journeys
        userJourneys.forEach((journey: any) => {
          const userJourneyInstance = new ASUserJourney();
          userJourneyInstance.setId(journey?.id);
          userJourneyInstance.setName(journey?.name);
          userJourneyInstance.setDescription(journey?.description);
          userJourneyInstance.setLastSavedTime(journey?.createdAt);
          userJourneyInstance.setLastUpdatedTime(journey?.updatedAt);
          userJourneyInstance.setImageUrl(journey?.image);

          this.addItem(userJourneyInstance);
        });

        // Update pagination info
        const pagingInfo = data?.paging;
        this.pageSize = pagingInfo?.pageSize;
        this.pageNumber = pagingInfo?.pageNumber;
        this.totalRecords = pagingInfo?.totalRecords;
      };

      this.clear();
      if (paginationOptions.loadAll) {
        let page = paginationOptions.pageNumber;
        let moreData = true;

        while (moreData) {
          await fetchPage(page);

          // Check if there is more data
          moreData = ASUtils.hasMoreData(
            paginationOptions.pageSize,
            this.pageNumber,
            this.totalRecords
          );

          // Move to the next page
          page++;
        }
      } else {
        await fetchPage(paginationOptions.pageNumber);
      }
    } catch (err) {
      throw throwError(err, Error_Name.FETCH_PUBLIC_USER_JOURNEY_ERR);
    }
  }

  public addNode(userJourney: string, node: ASUserJourneyNode): void {}

  public removeNode(userJourney: string, nodeName: string): void {}

  public async deleteItemById(id: string) {
    try {
      super.deleteItemById(id);
      this.delete(id);
    } catch (e) {
      throw await throwError(e, Error_Name.DELETE_USR_JOURNEY_ERR);
    }
  }

  public async deleteItemByName(name: string) {
    try {
      const item = this.getItemByName(name);
      super.deleteItemByName(name);
      if (item) {
        this.delete(item?.getId());
      }
    } catch (e) {
      throw await throwError(e, Error_Name.DELETE_USR_JOURNEY_ERR);
    }
  }

  private async delete(id: string) {
    try {
      const client = await AppStudioSDK.getApiClient();
      await client.callApi("DELETE", `/user-journey/${id}`);
    } catch (e) {
      throw await throwError(e, Error_Name.DELETE_USR_JOURNEY_ERR);
    }
  }
}
