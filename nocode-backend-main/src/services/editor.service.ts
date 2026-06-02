export interface GenerateComponentRequest {
  generateComponent: (message: string) => Promise<string>;
}

export interface EditComponentRequest {
  editComponent: (componentSchema: any, message: string) => Promise<string>;
}

export class AIEditorService {
  private generateComponentRequest: GenerateComponentRequest;
  private editComponentRequest: EditComponentRequest;

  constructor(
    generateComponentRequest: GenerateComponentRequest,
    editComponentRequest: EditComponentRequest
  ) {
    this.generateComponentRequest = generateComponentRequest;
    this.editComponentRequest = editComponentRequest;
  }

  async generateComponent(message: string): Promise<string> {
    return await this.generateComponentRequest.generateComponent(message);
  }

  async editComponent(componentSchema: any, message: string): Promise<string> {
    return await this.editComponentRequest.editComponent(componentSchema, message);
  }
}