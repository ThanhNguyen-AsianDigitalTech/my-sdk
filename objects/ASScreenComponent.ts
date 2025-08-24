import { ASConfigObject } from "./ASConfigObject";
import { ASObject } from "./ASObject";
import { ASWidgetList } from "./ASWidgetList";

export class ASScreenComponent extends ASObject {
  private dataMapping: ASConfigObject = {};
  private widgetList: ASWidgetList = new ASWidgetList();

  public getWidgetList = () => {
    return this.widgetList;
  };

  public addDataMap = (key: string, value: string) => {
    this.dataMapping[key] = value;
  };

  public addDataMapList = (map: ASConfigObject) => {
    for (const key in map) {
      if (map.hasOwnProperty(key)) {
        const value = map[key];
        this.dataMapping[key] = value;
      }
    }
  };

  getDataMapping = () => {
    return this.dataMapping;
  };

  public setDataMapping = (dataMap: ASConfigObject) => {
    this.dataMapping = dataMap;
  };
}
