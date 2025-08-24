export declare class ASFile {
    fileContent: string;
    contentType: string;
    extention: string;
    mimeType: string;
    getContent: () => string;
    getContentType: () => string;
    getExtention: () => string;
    getMimeType: () => string;
    setFileContent: (fileContent: string) => void;
    setContentType: (contentType: string) => void;
    setExtention: (extention: string) => void;
    setMimeType: (mimeType: string) => void;
}
