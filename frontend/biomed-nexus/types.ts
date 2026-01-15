export interface SubModule {
  title: string;
  type: 'app' | 'doc' | 'sim' | 'portal';
}

export interface ModuleCategory {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  iconName: string; // Mapping to Lucide icon string
  colorClass: string;
  items: SubModule[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
