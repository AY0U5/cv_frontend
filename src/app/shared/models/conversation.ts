export interface AgentDocumentEdit {
  reference: string;
  version?: number;
  kind: 'cv' | 'letter' | string;
  download_url: string;
}

export interface RecommendedAction {
  type: string;
  skill?: string;
  reason?: string;
  question?: string;
}

export interface PendingConfirmation {
  kind: string;
  job_ids: string[];
  summary: string;
}

export interface JobApplicationSummary {
  id: string;
  status: string;
  cv_id?: string | null;
  letter_id?: string | null;
  application_url?: string | null;
  match_score?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface SelectedJob {
  job_offer_id: string;
  id?: string;
  title: string;
  company: string;
  location?: string | null;
  city?: string | null;
  country?: string | null;
  source?: string | null;
  source_url?: string | null;
  summary?: string | null;
  description?: string | null;
  skills?: string[];
  remote_type?: string | null;
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string | null;
  posted_at?: string | null;
  freshness?: 'fresh' | 'stale' | 'expired' | 'unknown' | string;
  match_score?: number | null;
  origin?: 'agent' | 'manual' | string;
  selected_at?: string | null;
  conversation_id?: string | null;
  application?: JobApplicationSummary | null;
  is_saved?: boolean;
}

export interface ApplyOutcome {
  job_id?: string;
  job_offer_id?: string;
  title?: string;
  company?: string;
  application_id?: string;
  status?: string;
  application_status?: string;
  application_url?: string | null;
  match_score?: number | null;
  match_reasons?: string[];
  missing_skills?: string[];
  cv_id?: string | null;
  letter_id?: string | null;
  message?: string | null;
  error?: string | null;
}

export interface ApiMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface MessageSendResponse {
  conversation_id: string;
  user_message: ApiMessageItem;
  assistant_message: ApiMessageItem;
  document?: AgentDocumentEdit | null;
  recommended_actions?: RecommendedAction[];
  jobs_found?: SelectedJob[];
  applications?: ApplyOutcome[];
  pending_confirmation?: PendingConfirmation | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string; // ISO string (from created_at)
  document?: AgentDocumentEdit | null;
  recommended_actions?: RecommendedAction[];
  jobs_found?: SelectedJob[];
  applications?: ApplyOutcome[];
  pending_confirmation?: PendingConfirmation | null;
  pending_dismissed?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  messageCount?: number;
  messagesLoaded?: boolean;
  messages: ChatMessage[];
  context?: any;
}

export interface ConversationSummary {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  lastMessagePreview?: string;
}
