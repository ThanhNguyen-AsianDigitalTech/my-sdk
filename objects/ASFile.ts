export class ASFile {
  fileContent: any;
  contentType: string;
  extention: string;
  mimeType: string;

  public getFileContent = () => {
    return this.fileContent;
  };

  public setFileContent = (fileContent: string) => {
    this.fileContent = fileContent;
  };

  public getContentType = () => {
    return this.contentType;
  };

  public setContentType = (contentType: string) => {
    this.contentType = contentType;
  };

  public getExtention = () => {
    return this.extention;
  };

  public setExtention = (extention: string) => {
    this.extention = extention;
  };

  public getMimeType = () => {
    return this.mimeType;
  };

  public setMimeType = (mimeType: string) => {
    this.mimeType = mimeType;
  };
}
