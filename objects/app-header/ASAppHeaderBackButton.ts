import { AppStudioSDK } from "../axios-config/AppStudioSDK";
import { ERROR_MESSAGES } from "../error-handler/ErrorConstants";
import { ASAppHeader } from "./ASAppHeader";

export class ASAppHeaderBackButton {
  private isEnabled: boolean = true;
  private icon: string;
  private color: string;
  private size: number = 24;
  private isLargerBackButton: boolean = false;
  private parentRef: ASAppHeader;

  constructor(parentRef: ASAppHeader) {
    this.parentRef = parentRef;
  }

  public getIsEnabled() {
    return this.isEnabled;
  }

  public setIsEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  public setIcon(icon: string) {
    this.icon = icon;
  }

  public getIcon() {
    return this.icon;
  }

  public async uploadIcon(file: File) {
    try {
      const formData = new FormData();
      formData.set("file", file);

      const client = await AppStudioSDK.getApiClient();
      const { data } = await client.callApi(
        "PUT",
        `/app-bars/${this.parentRef.getId()}/back-button`,
        formData
      );

      const fileUrl = data.data.backButton.icon;

      this.icon = fileUrl;
    } catch (err) {
      throw new Error(ERROR_MESSAGES.UPLOAD_ICON_FAILED);
    }
  }

  public setColor(color: string) {
    this.color = color;
  }

  public getColor() {
    return this.color;
  }

  public setSize(size: number) {
    this.size = size;
  }

  public getSize() {
    return this.size;
  }

  public setIsLargerBackButton(largerBackButton: boolean) {
    this.isLargerBackButton = largerBackButton;
  }

  public getIsLargerBackButton() {
    return this.isLargerBackButton;
  }

  public async save() {
    try {
      const formData = new FormData();
      formData.set("isEnabled", String(this.isEnabled));
      formData.set("color", this.color);
      formData.set("size", String(this.size));
      formData.set("isLargerBackButton", String(this.isLargerBackButton));

      if (this.icon) {
        formData.set("icon", this.icon);
      }

      const client = await AppStudioSDK.getApiClient();
      await client.callApi(
        "PUT",
        `/app-bars/${this.parentRef.getId()}/back-button`,
        formData
      );
    } catch (err) {
      throw new Error(ERROR_MESSAGES.UPLOAD_ICON_FAILED);
    }
  }
}
