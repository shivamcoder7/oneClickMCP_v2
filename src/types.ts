export interface ProjectData {
  name: string;
  description: string;
  version: string;
  tools: Tool[];
}

export interface Tool {
  name: string;
  description: string;
  parameters: ToolParameter[];
  implementation: string;
}

export interface ToolParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  description: string;
  required: boolean;
  defaultValue?: any;
}

export interface DeploymentStatus {
  status: 'idle' | 'building' | 'deploying' | 'success' | 'error';
  url: string | null;
  error: string | null;
  buildLog?: string[];
}

export interface CloudflareConfig {
  apiToken?: string;
  accountId?: string;
  projectName?: string;
}