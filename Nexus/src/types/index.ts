export type Role = 'user' | 'assistant' | 'system';

export interface ChatMessageData {
  id: string;
  role: Role;
  content: string;
  multimodalContent?: any[];
  model?: string;
  tokenCount?: number;
  createdAt: Date;
}
