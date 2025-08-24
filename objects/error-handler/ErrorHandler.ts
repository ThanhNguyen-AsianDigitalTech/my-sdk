import axios from "axios";
import { SDKError } from "./SDKError";
import { ERROR_MESSAGES, Error_Name } from "./ErrorConstants";

export const throwError = (error: any, errorName: Error_Name): never => {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      throw new SDKError(errorName, error.response.data.message);
    } else if (error.request) {
      throw new SDKError(errorName, ERROR_MESSAGES.UNKNOWN_ERROR);
    }
  }
  throw new SDKError(errorName, error.message, error);
};