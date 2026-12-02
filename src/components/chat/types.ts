export type ChatType = 'group' | 'dm';

export interface LocationCardPayload {
  title: string; // e.g. "Block 38 (School of CSE)"
  subtitle: string; // e.g. "Main Academic Complex • Center of Tech"
  coordinates?: [number, number];
  category?: string; // "Academic", "Shopping", "Food", "Landmark"
}

export interface FacultyCardPayload {
  name: string; // e.g. "Dr. A. Sharma"
  designation: string; // e.g. "Professor & HOD, School of CSE"
  cabin: string; // e.g. "38-402"
  block: string; // e.g. "Block 38"
  email: string;
  avatar?: string;
}

export interface PostCardPayload {
  postId: string;
  authorName: string;
  caption: string;
  imageUrl?: string;
  location?: string;
}

export interface DocumentAttachmentPayload {
  name: string;
  size: string;
  mimeType: string;
  url?: string;
}

export interface VoiceNotePayload {
  durationSec: number;
  audioUrl?: string;
  waveform: number[];
}

export interface ReplyQuote {
  id: string;
  senderName: string;
  text: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  timestamp: string; // "12:45 PM"
  rawTime: number; // Date.now()
  text?: string;
  mediaUrl?: string;
  status: 'sent' | 'delivered' | 'read';
  isOutgoing: boolean;
  reactions?: Record<string, string[]>;
  replyTo?: ReplyQuote;
  locationPayload?: LocationCardPayload;
  facultyPayload?: FacultyCardPayload;
  postPayload?: PostCardPayload;
  attachmentPayload?: DocumentAttachmentPayload;
  voiceNotePayload?: VoiceNotePayload;
}

export interface ChatThread {
  id: string;
  type: ChatType;
  name: string;
  avatar: string;
  category?: 'Academic' | 'Hostel' | 'Club' | 'Project' | 'Direct';
  online?: boolean;
  statusText?: string; // "Online", "Typing...", "Last seen today at 2:15 PM"
  membersCount?: number;
  members?: string[];
  unreadCount: number;
  isPinned?: boolean;
  isMuted?: boolean;
  messages: ChatMessage[];
  lastMessage?: {
    text: string;
    timestamp: string;
    senderName?: string;
  };
}

export interface CampusContact {
  id: string;
  name: string;
  role: string;
  department: string;
  avatar: string;
  status: string;
  isFaculty?: boolean;
  cabin?: string;
}
