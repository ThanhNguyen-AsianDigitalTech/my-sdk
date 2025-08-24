import { ASFile } from "../ASFile";
import { ASUtils } from "./ASUtils";
import axios from "axios";
import fs from "fs";
import yaml from "yaml";
import { ASClientEnvironmentEnum } from "./enums";
import { ERROR_MESSAGES, Error_Name } from "../error-handler/ErrorConstants";
import { ASWorkflowLibrary } from "../workflow-objects/ASWorkflowLibrary";
import {
  ASArazzoWorkflowFactory,
  IImportedWorkflows,
  IValidationResult,
} from "../workflow-objects/ASArazzoWorkflowFactory";
import { throwError } from "../error-handler/ErrorHandler";
import { AppStudioSDK } from "../axios-config/AppStudioSDK";

export class ASFileImporter {
  file: ASFile;

  public async importRemoteFileFromURL(fileUrl: string): Promise<ASFile> {
    try {
      const asFile = new ASFile();
      const response = await axios.get(fileUrl);
      if (response.headers["content-type"].includes("application/json")) {
        asFile.setContentType("json");
        asFile.setExtention(".json");
        asFile.setMimeType("application/json");
        asFile.setFileContent(response.data);
      } else if (
        response.headers["content-type"].includes("application/yaml") ||
        response.headers["content-type"].includes("application/x-yaml") ||
        response.headers["content-type"].includes("text/yaml")
      ) {
        asFile.setContentType("yaml");
        asFile.setExtention(".yaml");
        asFile.setMimeType("text/yaml");
        asFile.setFileContent(yaml.parse(response.data));
      } else {
        throw new Error(ERROR_MESSAGES.UNSUPPORTED_FILE_FORMAT);
      }

      return asFile;
    } catch (error) {
      throw error;
    }
  }

  private async importLocalFile(filePath: string): Promise<ASFile> {
    const file = new ASFile();
    const clientEnvironment = ASUtils.getClientEnvironment();
    if (clientEnvironment === ASClientEnvironmentEnum.NODE_JS) {
      try {
        const fileContent = await fs.promises.readFile(filePath, "utf-8");
        this.processFileContent(file, fileContent);
      } catch (error) {
        throw error;
      }
    }

    return file;
  }
  public async importFile(file: File | string) {
    if (typeof file === "string") {
      if (/^https?:\/\//i.test(file)) {
        return await this.importRemoteFileFromURL(file);
      } else {
        return await this.importLocalFile(file);
      }
    } else {
      return await this.importBufferFile(file);
    }
  }

  private isJsonContent(content: string): boolean {
    try {
      JSON.parse(content);
      return true;
    } catch {
      return false;
    }
  }

  private async importBufferFile(file: File): Promise<ASFile> {
    try {
      const fileInstance = new ASFile();
      const fileContent = await this.readFileAsText(file);
      this.processFileContent(fileInstance, fileContent);
      return fileInstance;
    } catch (error) {
      throw error;
    }
  }

  private isYamlContent(content: string): boolean {
    try {
      yaml.parse(content);
      return true;
    } catch (e) {
      return false;
    }
  }

  private processFileContent(file: ASFile, content: string): void {
    if (this.isJsonContent(content)) {
      file.setContentType("json");
      file.setExtention(".json");
      file.setMimeType("application/json");
      file.setFileContent(content);
    } else if (this.isYamlContent(content)) {
      file.setContentType("yaml");
      file.setExtention(".yaml");
      file.setMimeType("text/yaml");
      file.setFileContent(yaml.parse(content));
    } else {
      throw new Error(ERROR_MESSAGES.UNSUPPORTED_FILE_FORMAT);
    }
  }

  private readFileAsText(file: File): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target) {
          const content = event.target.result as ArrayBuffer;
          const textDecoder = new TextDecoder();
          resolve(textDecoder.decode(content));
        } else {
          reject(new Error("Failed to read file."));
        }
      };
      reader.onerror = () => reject(new Error("Error reading file."));
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Import workflow file and process it through ASArazzoWorkflowFactory
   * Returns a ASWorkflowLibrary containing the processed workflows
   */

  public async importWorkflowFile(
    file: File | string,
    workflowLibrary?: ASWorkflowLibrary
  ): Promise<IValidationResult> {
    try {
      // Import the file content
      const fileData: ASFile = await this.importFile(file);

      // Determine content type
      const contentType = fileData.contentType === "json" ? "JSON" : "YAML";

      // Process through ASArazzoWorkflowFactory
      const factory = new ASArazzoWorkflowFactory();
      const validationResult = await factory.processWorkflow(
        fileData.fileContent,
        contentType,
        workflowLibrary
      );
      if (validationResult.errors.length > 0) {
        if (workflowLibrary) {
          workflowLibrary.rollbackFailedWorkflows();
        }
      }

      if (validationResult.errors.length === 0) {
        await validationResult.workflowLibrary?.save();
      }

      if (
        validationResult.importedWorkflows.length === 1 &&
        file instanceof File
      ) {
        await this.uploadOriginalFilesForWorkflows(
          file,
          validationResult.importedWorkflows,
          validationResult.workflowLibrary
        );
      }

      return validationResult;
    } catch (err) {
      if (workflowLibrary) {
        workflowLibrary?.rollbackFailedWorkflows();
      }
      throw throwError(err, Error_Name.IMPRT_WRKFL_ERR);
    }
  }

  private async uploadOriginalFilesForWorkflows(
    file: File,
    importedWorkflows: IImportedWorkflows[],
    workflowLibrary: ASWorkflowLibrary
  ) {
    for (const importedWorkflow of importedWorkflows) {
      const workflow = Array.from(workflowLibrary).find(
        (wf) =>
          wf.getName() === importedWorkflow.id &&
          wf.getWorkflowInfo().getVersion() === importedWorkflow.version
      );

      if (workflow) {
        const formData = new FormData();
        formData.set("file", file);
        const client = await AppStudioSDK.getApiClient();
        await client.callApi(
          "PUT",
          `/workflows/${workflow.getId()}/arazzo-version`,
          formData
        );
      }
    }
  }
}
