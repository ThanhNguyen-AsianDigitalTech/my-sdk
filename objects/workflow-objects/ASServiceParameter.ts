export class ASServiceParameter {
  private name: string;
  private in: "query" | "path" | "body" | "header";
  private required: boolean;
  private value: string;
}
