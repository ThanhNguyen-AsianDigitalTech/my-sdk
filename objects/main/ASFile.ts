export class ASFile {
  fileContent: string;
  contentType: string;
  extention: string;
  mimeType: string;

  public getContent = () => {
    return this.fileContent;
  };

  public getContentType = () => {
    return this.contentType;
  };

  public getExtention = () => {
    return this.extention;
  };

  public getMimeType = () => {
    return this.mimeType;
  };

  public setFileContent = (fileContent: string) => {
    this.fileContent = fileContent;
  };

  public setContentType = (contentType: string) => {
    this.contentType = contentType;
  };

  public setExtention = (extention: string) => {
    this.extention = extention;
  };

  public setMimeType = (mimeType: string) => {
    this.mimeType = mimeType;
  };
}
