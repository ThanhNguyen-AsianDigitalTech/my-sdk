import { ASUserJourneyNode } from "./ASUserJourneyNode";
import { ASScreen } from "./ASScreen";
import { ASObject } from "./ASObject";
import { ASScreenList } from "./ASScreenList";
import { ASScreenParameter } from "./ASScreenParameter";

export enum ASUserJourneyNodeType {
  SCREEN = "SCREEN",
  BRANCH = "BRANCH",
  WORKFLOW = "WORKFLOW",
  USER_JOURNEY = "USER_JOURNEY",
}

type USER_JOURNEY_SCREENS = ASScreenList;

export class ASUserJourney extends ASObject {
  public entryPoint: ASUserJourneyNode | null;
  public screens: USER_JOURNEY_SCREENS;
  public nodes: ASUserJourneyNode[]; // Branches , screens, workflows
  public imageUrl: string;

  constructor(data?: any) {
    super();

    if (data) {
      const { entryPoint = null, id, name, screens, nodes } = data || {};
      this.entryPoint = entryPoint ? new ASUserJourneyNode(entryPoint) : null;
      this.id = id;
      this.name = name;
      const _screenList = new ASScreenList();
      screens.map((_screen: any) => {
        const newScreen = new ASScreen(_screen?.name);
        (_screen?.screenParams ?? []).forEach((param: any) => {
          const paramObject = param;
          const paramInstance = new ASScreenParameter();
          paramInstance.setId(paramObject.id);
          paramInstance.setDataType(paramObject.type);
          paramInstance.setName(paramObject.name);
          newScreen.getScreenParams().addItem(paramInstance);
        });
        _screenList.addItem(newScreen);
      });
      this.screens = _screenList;
      this.nodes = Array.isArray(nodes)
        ? nodes.map((_node: ASUserJourneyNode) => {
            return new ASUserJourneyNode(_node);
          })
        : [];
    }
  }

  public setEntryPoint(node: ASUserJourneyNode): void {
    this.entryPoint = node;
  }

  public getEntryPoint(): ASUserJourneyNode | null {
    return this.entryPoint;
  }

  public getEntryScreen(): ASScreen | undefined {
    return this.screens.getItemByName(this.entryPoint?.getName() || "");
  }

  public getUserJourneyId(): string {
    return this.id;
  }

  public getUserJourneyName(): string {
    return this.name;
  }

  public getUserJourneyScreenList(): USER_JOURNEY_SCREENS {
    return this.screens;
  }

  public setImageUrl(imageUrl: string) {
    this.imageUrl = imageUrl;
  }

  public getImageUrl() {
    return this.imageUrl;
  }
}
