export type NexusState = 'Ambient' | 'Task' | 'DeepReasoning' | 'Accessibility';

export type Mood = 'Creative' | 'Friendly' | 'Calm' | 'Thinking' | 'Pro';
export type Theme = 'Cyber' | 'Minimal' | 'Vibrant';

export interface Message {
  id: string;
  role: 'user' | 'nexus';
  content: string;
  timestamp: number;
  core?: 'Dudo' | 'Gemini' | 'Claude';
  liked?: boolean;
  unliked?: boolean;
}

export interface ChatHistory {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: number;
  messages: Message[];
  isArchived?: boolean;
  isFavorite?: boolean;
}

export interface BiometricData {
  heartRate: number;
  stressLevel: number;
  focusLevel: number;
  energy: number;
}

export type TransactionStatus = 'pending' | 'verifying' | 'approved' | 'rejected';

export interface Transaction {
  id: string;
  userId: string;
  userEmail: string;
  senderNumber: string;
  trxId: string;
  amount: number;
  status: TransactionStatus;
  timestamp: number;
  screenshotUrl?: string;
  suspicious?: boolean;
  rejectionReason?: string;
}

export interface UserSettings {
  userName: string;
  theme: Theme;
  notifications: boolean;
  isPro: boolean;
  role?: 'user' | 'admin' | 'pro';
}
