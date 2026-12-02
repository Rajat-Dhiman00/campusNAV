export interface Story {
  id: string;
  clubName: string;
  clubHandle: string;
  avatar: string;
  verified: boolean;
  hasUnseen: boolean;
  timestamp: string;
  mediaUrl: string;
  caption?: string;
  badge?: string;
}

export interface Comment {
  id: string;
  authorName: string;
  authorAvatar: string;
  authorHandle: string;
  timestamp: string;
  text: string;
  likes: number;
  isLiked?: boolean;
}

export interface Post {
  id: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  badge?: string; // e.g. "Club Lead", "B.Tech CSE '25", "Faculty"
  verified?: boolean;
  timestamp: string;
  location: string; // e.g. 'Uni-Mall', 'Block 38', 'Baldev Raj Mittal Unipolis', 'Robo Park'
  caption: string;
  hashtags: string[]; // e.g. ['#LPU', '#OneWorld', '#CampusLife']
  imageUrl?: string;
  imageAlt?: string;
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  isSaved: boolean;
  comments: Comment[];
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  regNo: string;
  department: string;
  hostel: string;
  bio: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  posts: Post[];
  savedPostIds: string[];
}
