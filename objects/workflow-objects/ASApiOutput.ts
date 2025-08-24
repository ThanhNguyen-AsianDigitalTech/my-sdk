import { ASConfigObject } from "../ASConfigObject";
import { ASSchema } from "./ASSchema";

export class ASApiOutput {
  private customeKey: ASConfigObject = {};
  private contentType: string;
  private body: ASSchema = new ASSchema();
}
