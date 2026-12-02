import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Plus,
  Search,
  Flame,
  Calendar,
  Users,
  Compass,
  CheckCircle2,
  X
} from 'lucide-react';
import { Story, Post, UserProfile } from './types';
import {
  INITIAL_STORIES,
  INITIAL_POSTS,
  CURRENT_USER,
  AVATARS,
  getProfileForAuthor
} from './socialData';
import { StoriesStrip } from './StoriesStrip';
import { StoryViewerModal } from './StoryViewerModal';
import { PostCard } from './PostCard';
import { CreatePostModal } from './CreatePostModal';
import { UserProfileModal } from './UserProfileModal';
import { ImageViewerModal } from './ImageViewerModal';
import { useLanguage } from '../../context/LanguageContext';

const STORAGE_KEYS = {
  posts: 'lpu_connect_social_posts',
  stories: 'lpu_connect_social_stories',
  followed: 'lpu_connect_social_followed'
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors cleanly
  }
}

interface SocialFeedProps {
  onNavigateToLocation?: (locationName: string) => void;
  onShareToMessenger?: (shareData: {
    type: 'post' | 'location' | 'faculty';
    title: string;
    subtitle: string;
    details: any;
  }) => void;
}

export const SocialFeed: React.FC<SocialFeedProps> = ({
  onNavigateToLocation,
  onShareToMessenger
}) => {
  const { language, t } = useLanguage();

  // Persistent State
  const [stories, setStories] = useState<Story[]>(() =>
    loadFromStorage<Story[]>(STORAGE_KEYS.stories, INITIAL_STORIES)
  );
  const [posts, setPosts] = useState<Post[]>(() =>
    loadFromStorage<Post[]>(STORAGE_KEYS.posts, INITIAL_POSTS)
  );
  const [followedClubs, setFollowedClubs] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.followed, ['Coding Club LPU'])
  );

  const [userProfile] = useState<UserProfile>(CURRENT_USER);
  const [activeFilter, setActiveFilter] = useState<'all' | 'clubs' | 'fests' | 'hostels'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal states
  const [selectedStoryIndex, setSelectedStoryIndex] = useState<number | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [viewedProfile, setViewedProfile] = useState<UserProfile | null>(null);
  const [activeImageView, setActiveImageView] = useState<{ url: string; alt?: string } | null>(null);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.posts, posts);
  }, [posts]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.stories, stories);
  }, [stories]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.followed, followedClubs);
  }, [followedClubs]);

  const labels = {
    en: {
      eyebrow: 'Campus Social & Buzz',
      title: t.socialFeed || 'LPU Pulse Feed',
      subtitle:
        'Discover student clubs, One World & Youth Vibe updates, and moments from across Lovely Professional University.',
      myProfile: 'My Profile',
      createPost: 'Create Post',
      quickTrigger: "Share what's happening on campus today...",
      allCampus: 'All Campus',
      fests: '✨ One World & Fests',
      clubs: '💻 Coding & Robotics',
      hostels: '🏠 Hostel & Life',
      searchPlaceholder: 'Search posts or #tags...',
      noPostsTitle: 'No posts found',
      noPostsDesc:
        'No campus updates match your current filter or search query. Try clearing the filter or be the first to create a post!',
      resetFilters: 'Reset Filters',
      trendingTitle: 'Campus Trending',
      clubsToFollow: 'Clubs to Follow',
      following: 'Following',
      follow: 'Follow',
      calendar: 'Campus Calendar',
      viewVenue: 'View Venue on Map',
      filteringBy: 'Filtering by:'
    },
    hi: {
      eyebrow: 'कैंपस सोशल और बज़',
      title: t.socialFeed || 'LPU पल्स फ़ीड',
      subtitle:
        'लवली प्रोफेशनल यूनिवर्सिटी के छात्र क्लब, वन वर्ल्ड और यूथ वाइब अपडेट खोजें।',
      myProfile: 'मेरी प्रोफ़ाइल',
      createPost: 'पोस्ट बनाएँ',
      quickTrigger: 'आज कैंपस में क्या हो रहा है, साझा करें...',
      allCampus: 'पूरा कैंपस',
      fests: '✨ वन वर्ल्ड व फेस्ट',
      clubs: '💻 कोडिंग व रोबोटिक्स',
      hostels: '🏠 हॉस्टल व जीवन',
      searchPlaceholder: 'पोस्ट या #टैग खोजें...',
      noPostsTitle: 'कोई पोस्ट नहीं मिली',
      noPostsDesc:
        'आपके फ़िल्टर या खोज से कोई कैंपस अपडेट मेल नहीं खाता। फ़िल्टर रीसेट करें या नई पोस्ट बनाएँ!',
      resetFilters: 'फ़िल्टर रीसेट करें',
      trendingTitle: 'कैंपस ट्रेंडिंग',
      clubsToFollow: 'फ़ॉलो करने योग्य क्लब',
      following: 'फ़ॉलो किया',
      follow: 'फ़ॉलो करें',
      calendar: 'कैंपस कैलेंडर',
      viewVenue: 'मानचित्र पर स्थान देखें',
      filteringBy: 'फ़िल्टर:'
    },
    pa: {
      eyebrow: 'ਕੈਂਪਸ ਸੋਸ਼ਲ ਅਤੇ ਬਜ਼',
      title: t.socialFeed || 'LPU ਪਲਸ ਫੀਡ',
      subtitle:
        'ਲਵਲੀ ਪ੍ਰੋਫੈਸ਼ਨਲ ਯੂਨੀਵਰਸਿਟੀ ਦੇ ਵਿਦਿਆਰਥੀ ਕਲੱਬ, ਵਨ ਵਰਲਡ ਅਤੇ ਯੂਥ ਵਾਈਬ ਅੱਪਡੇਟ ਦੇਖੋ।',
      myProfile: 'ਮੇਰੀ ਪ੍ਰੋਫਾਈਲ',
      createPost: 'ਪੋਸਟ ਬਣਾਓ',
      quickTrigger: 'ਅੱਜ ਕੈਂਪਸ ਵਿੱਚ ਕੀ ਹੋ ਰਿਹਾ ਹੈ, ਸਾਂਝਾ ਕਰੋ...',
      allCampus: 'ਸਾਰਾ ਕੈਂਪਸ',
      fests: '✨ ਵਨ ਵਰਲਡ ਅਤੇ ਫੈਸਟ',
      clubs: '💻 ਕੋਡਿੰਗ ਅਤੇ ਰੋਬੋਟਿਕਸ',
      hostels: '🏠 ਹੋਸਟਲ ਅਤੇ ਜੀਵਨ',
      searchPlaceholder: 'ਪੋਸਟਾਂ ਜਾਂ #ਟੈਗ ਖੋਜੋ...',
      noPostsTitle: 'ਕੋਈ ਪੋਸਟ ਨਹੀਂ ਮਿਲੀ',
      noPostsDesc:
        'ਤੁਹਾਡੇ ਫਿਲਟਰ ਜਾਂ ਖੋਜ ਨਾਲ ਕੋਈ ਕੈਂਪਸ ਅੱਪਡੇਟ ਮੇਲ ਨਹੀਂ ਖਾਂਦਾ। ਫਿਲਟਰ ਸਾਫ਼ ਕਰੋ ਜਾਂ ਪਹਿਲੀ ਪੋਸਟ ਬਣਾਓ!',
      resetFilters: 'ਫਿਲਟਰ ਰੀਸੈੱਟ ਕਰੋ',
      trendingTitle: 'ਕੈਂਪਸ ਟ੍ਰੈਂਡਿੰਗ',
      clubsToFollow: 'ਫਾਲੋ ਕਰਨ ਲਈ ਕਲੱਬ',
      following: 'ਫਾਲੋ ਕੀਤਾ',
      follow: 'ਫਾਲੋ ਕਰੋ',
      calendar: 'ਕੈਂਪਸ ਕੈਲੰਡਰ',
      viewVenue: 'ਨਕਸ਼ੇ ਤੇ ਸਥਾਨ ਵੇਖੋ',
      filteringBy: 'ਫਿਲਟਰ:'
    }
  }[language];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handlers
  const handleLikePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const newLiked = !p.isLiked;
          return {
            ...p,
            isLiked: newLiked,
            likesCount: newLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1)
          };
        }
        return p;
      })
    );
  };

  const handleSavePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const newSaved = !p.isSaved;
          showToast(newSaved ? 'Post saved to bookmarks' : 'Post removed from bookmarks');
          return {
            ...p,
            isSaved: newSaved
          };
        }
        return p;
      })
    );
  };

  const handleAddComment = (postId: string, text: string) => {
    const newComment = {
      id: `comment-${Date.now()}`,
      authorName: userProfile.name,
      authorHandle: userProfile.handle,
      authorAvatar: userProfile.avatar,
      timestamp: 'Just now',
      text,
      likes: 0,
      isLiked: false
    };

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            commentsCount: p.commentsCount + 1,
            comments: [newComment, ...p.comments]
          };
        }
        return p;
      })
    );
    showToast('Comment added');
  };

  const handleLikeComment = (postId: string, commentId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: p.comments.map((c) => {
            if (c.id !== commentId) return c;
            const nextLiked = !c.isLiked;
            return {
              ...c,
              isLiked: nextLiked,
              likes: nextLiked ? c.likes + 1 : Math.max(0, c.likes - 1)
            };
          })
        };
      })
    );
  };

  const handleCreatePost = (newPostData: any) => {
    const fullPost: Post = {
      ...newPostData,
      id: `post-${Date.now()}`,
      likesCount: 0,
      commentsCount: 0,
      isLiked: false,
      isSaved: false,
      comments: []
    };

    setPosts((prev) => [fullPost, ...prev]);
    showToast('Post published to LPU Campus Feed! 🎉');
  };

  const handleUpdatePost = (
    postId: string,
    updates: { caption: string; location: string; hashtags: string[]; imageUrl?: string }
  ) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              caption: updates.caption,
              location: updates.location,
              hashtags: updates.hashtags,
              imageUrl: updates.imageUrl,
              timestamp: p.timestamp.includes('(edited)') ? p.timestamp : `${p.timestamp} (edited)`
            }
          : p
      )
    );
    setEditingPost(null);
    showToast('Post updated!');
  };

  const handleDeletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    showToast('Post deleted from feed');
  };

  const handleStoryViewed = (storyId: string) => {
    setStories((prev) =>
      prev.map((s) => (s.id === storyId ? { ...s, hasUnseen: false } : s))
    );
  };

  const handleStoryReply = (story: Story, text: string) => {
    showToast(`Reply sent to ${story.clubName}: "${text}"`);
    if (onShareToMessenger) {
      onShareToMessenger({
        type: 'post',
        title: `Reply to ${story.clubName}'s Story`,
        subtitle: text,
        details: { storyId: story.id, mediaUrl: story.mediaUrl }
      });
    }
  };

  const handleShareToMessenger = (post: Post) => {
    if (onShareToMessenger) {
      onShareToMessenger({
        type: 'post',
        title: `Post by ${post.authorName}`,
        subtitle: post.caption.slice(0, 80) + (post.caption.length > 80 ? '...' : ''),
        details: {
          postId: post.id,
          location: post.location,
          imageUrl: post.imageUrl
        }
      });
      showToast('Post shared to Campus Messenger active chat! 💬');
    } else {
      showToast('Shared to Campus Messenger!');
    }
  };

  const toggleFollowClub = (clubName: string) => {
    setFollowedClubs((prev) =>
      prev.includes(clubName)
        ? prev.filter((c) => c !== clubName)
        : [...prev, clubName]
    );
    showToast(
      followedClubs.includes(clubName)
        ? `Unfollowed ${clubName}`
        : `Following ${clubName} updates! ✨`
    );
  };

  const handleOpenAuthorProfile = (handle: string, fallbackPost?: Post) => {
    const profile = getProfileForAuthor(handle, fallbackPost, posts);
    setViewedProfile(profile);
  };

  const handleHashtagClick = (tag: string) => {
    setActiveFilter('all');
    setSearchQuery(tag);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Filtered feed by ${tag}`);
  };

  // Filter posts
  const filteredPosts = posts.filter((post) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      post.caption.toLowerCase().includes(q) ||
      post.authorName.toLowerCase().includes(q) ||
      post.location.toLowerCase().includes(q) ||
      post.hashtags.some((tagItem) => tagItem.toLowerCase().includes(q));

    if (!matchesSearch) return false;

    if (activeFilter === 'clubs') {
      return (
        post.badge?.includes('Club') ||
        post.badge?.includes('Tech') ||
        post.hashtags.some((tagItem) => ['#CodingClub', '#RoboticsClub'].includes(tagItem))
      );
    }
    if (activeFilter === 'fests') {
      return (
        post.badge?.includes('Fest') ||
        post.hashtags.some((tagItem) => ['#OneWorld', '#YouthVibe'].includes(tagItem))
      );
    }
    if (activeFilter === 'hostels') {
      return (
        post.location.includes('Hostel') ||
        post.location.includes('Uni-Mall') ||
        post.hashtags.some((tagItem) => ['#HostelDiaries', '#SunsetVibes', '#UniMall'].includes(tagItem))
      );
    }
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-1 sm:px-3 py-2 md:py-4">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-[70] bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-4 py-2.5 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2 animate-fade-in border border-slate-700">
          <CheckCircle2 size={15} className="text-emerald-500" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner / Feed Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-orange-600 uppercase mb-1">
            <Sparkles size={14} />
            <span>{labels.eyebrow}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            {labels.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {labels.subtitle}
          </p>
        </div>

        {/* Top Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => handleOpenAuthorProfile(userProfile.handle)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
          >
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-5 h-5 rounded-full object-cover"
            />
            <span>{labels.myProfile}</span>
          </button>

          <button
            onClick={() => {
              setEditingPost(null);
              setIsCreateModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-all shadow-md shadow-orange-600/20 active:scale-95"
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>{labels.createPost}</span>
          </button>
        </div>
      </div>

      {/* Stories Strip */}
      <StoriesStrip
        stories={stories}
        onSelectStory={(idx) => setSelectedStoryIndex(idx)}
        currentUserAvatar={userProfile.avatar}
        onAddStoryClick={() => {
          setEditingPost(null);
          setIsCreateModalOpen(true);
        }}
      />

      {/* Main Grid: Feed + Right Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Posts Stream (8 cols) */}
        <div className="lg:col-span-8">
          {/* Quick Create Trigger Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm mb-6 flex items-center gap-3">
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-orange-500/20 flex-shrink-0"
            />
            <button
              onClick={() => {
                setEditingPost(null);
                setIsCreateModalOpen(true);
              }}
              className="flex-1 text-left px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 rounded-xl text-xs text-slate-400 font-medium transition-colors"
            >
              {labels.quickTrigger}
            </button>
            <button
              onClick={() => {
                setEditingPost(null);
                setIsCreateModalOpen(true);
              }}
              className="p-2.5 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-orange-600 hover:bg-orange-100 transition-colors"
              title={labels.createPost}
            >
              <Plus size={18} />
            </button>
          </div>

          {/* Category Filter Pills & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  activeFilter === 'all'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
              >
                {labels.allCampus} ({posts.length})
              </button>
              <button
                onClick={() => setActiveFilter('fests')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  activeFilter === 'fests'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
              >
                {labels.fests}
              </button>
              <button
                onClick={() => setActiveFilter('clubs')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  activeFilter === 'clubs'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
              >
                {labels.clubs}
              </button>
              <button
                onClick={() => setActiveFilter('hostels')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  activeFilter === 'hostels'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
              >
                {labels.hostels}
              </button>
            </div>

            {/* Filter / Search input */}
            <div className="relative min-w-[200px]">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                className="w-full pl-8 pr-7 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-orange-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {searchQuery && (
            <div className="mb-4 flex items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">{labels.filteringBy}</span>
              <span className="inline-flex items-center gap-1.5 bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 px-2.5 py-1 rounded-full font-semibold">
                {searchQuery}
                <button onClick={() => setSearchQuery('')} className="hover:text-orange-900">
                  <X size={12} />
                </button>
              </span>
            </div>
          )}

          {/* Posts Stream */}
          {filteredPosts.length > 0 ? (
            <div className="space-y-6">
              {filteredPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUserHandle={userProfile.handle}
                  onLike={handleLikePost}
                  onSave={handleSavePost}
                  onAddComment={handleAddComment}
                  onLikeComment={handleLikeComment}
                  onEditPost={(p) => {
                    setEditingPost(p);
                    setIsCreateModalOpen(true);
                  }}
                  onDeletePost={handleDeletePost}
                  onHashtagClick={handleHashtagClick}
                  onImageClick={(url, alt) => setActiveImageView({ url, alt })}
                  onLocationClick={(loc) => {
                    if (onNavigateToLocation) {
                      onNavigateToLocation(loc);
                    } else {
                      showToast(`Navigating to ${loc}...`);
                    }
                  }}
                  onShareToMessenger={handleShareToMessenger}
                  onAuthorClick={(handle, p) => handleOpenAuthorProfile(handle, p)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
              <Compass size={36} className="mx-auto text-orange-500 mb-3 opacity-60" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {labels.noPostsTitle}
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                {labels.noPostsDesc}
              </p>
              <button
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
                className="mt-4 px-4 py-2 bg-orange-50 dark:bg-orange-950/40 text-orange-600 rounded-xl text-xs font-semibold hover:bg-orange-100 transition-colors"
              >
                {labels.resetFilters}
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Trending, Clubs, Events Widgets (4 cols) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Trending LPU Hashtags */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 rounded-lg bg-orange-100 dark:bg-orange-950/60 text-orange-600">
                <Flame size={15} />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                {labels.trendingTitle}
              </h3>
            </div>
            <div className="space-y-2.5">
              {[
                { tag: '#OneWorld', count: '1.4k posts', category: 'Baldev Raj Mittal Unipolis' },
                { tag: '#YouthVibe', count: '980 posts', category: 'Annual Cultural Fest' },
                { tag: '#Block38', count: '740 posts', category: 'School of CSE' },
                { tag: '#UniMall', count: '512 posts', category: 'Food Court & Rooftop' },
                { tag: '#RoboPark', count: '380 posts', category: 'Robotics & Drone Trials' }
              ].map((item) => (
                <button
                  key={item.tag}
                  onClick={() => handleHashtagClick(item.tag)}
                  className="w-full flex items-center justify-between text-left p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                >
                  <div>
                    <span className="block text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-orange-600 transition-colors">
                      {item.tag}
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      {item.category}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                    {item.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Recommended Student Clubs */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-600">
                  <Users size={15} />
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                  {labels.clubsToFollow}
                </h3>
              </div>
            </div>
            <div className="space-y-3">
              {[
                {
                  name: 'Coding Club LPU',
                  handle: 'codingclub_lpu',
                  desc: 'Block 38 • 2.8k members',
                  avatar: AVATARS.codingClub
                },
                {
                  name: 'Robotics Club',
                  handle: 'robotics_lpu',
                  desc: 'Robo Park • 1.2k members',
                  avatar: AVATARS.robotics
                },
                {
                  name: 'OASIS Cultural Society',
                  handle: 'oasis_lpu',
                  desc: 'Shanti Devi Mittal Aud. • 3.1k members',
                  avatar: AVATARS.oasis
                },
                {
                  name: 'Student Council',
                  handle: 'studentcouncil.lpu',
                  desc: 'Uni-Mall • Official Body',
                  avatar: AVATARS.council
                }
              ].map((club) => {
                const isFollowed = followedClubs.includes(club.name);
                return (
                  <div
                    key={club.name}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <button
                      onClick={() => handleOpenAuthorProfile(club.handle)}
                      className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-80"
                    >
                      <img
                        src={club.avatar}
                        alt={club.name}
                        className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="block font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {club.name}
                        </span>
                        <span className="block text-[10px] text-slate-400 truncate">
                          {club.desc}
                        </span>
                      </div>
                    </button>
                    <button
                      onClick={() => toggleFollowClub(club.name)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all flex-shrink-0 ${
                        isFollowed
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          : 'bg-orange-600 text-white hover:bg-orange-700 shadow-sm'
                      }`}
                    >
                      {isFollowed ? labels.following : labels.follow}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upcoming Campus Highlights */}
          <div className="bg-gradient-to-br from-orange-500 to-amber-600 text-white rounded-2xl p-5 shadow-md">
            <div className="flex items-center gap-2 text-white/90 text-xs font-semibold mb-2">
              <Calendar size={14} />
              <span>{labels.calendar}</span>
            </div>
            <h4 className="font-extrabold text-base mb-1">One World 2026</h4>
            <p className="text-xs text-white/80 leading-relaxed mb-3">
              March 4-6 at Baldev Raj Mittal Unipolis. International food stalls, live cultural processions & mega DJ night!
            </p>
            <button
              onClick={() => {
                if (onNavigateToLocation) {
                  onNavigateToLocation('Baldev Raj Mittal Unipolis');
                } else {
                  showToast('Navigating to Unipolis on campus map...');
                }
              }}
              className="w-full py-2 bg-white text-orange-700 rounded-xl text-xs font-bold hover:bg-white/90 transition-colors flex items-center justify-center gap-1.5"
            >
              <Compass size={14} />
              <span>{labels.viewVenue}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Modals */}
      {selectedStoryIndex !== null && (
        <StoryViewerModal
          stories={stories}
          initialIndex={selectedStoryIndex}
          isOpen={selectedStoryIndex !== null}
          onClose={() => setSelectedStoryIndex(null)}
          onStoryViewed={handleStoryViewed}
          onSendReply={handleStoryReply}
        />
      )}

      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingPost(null);
        }}
        currentUser={userProfile}
        editingPost={editingPost}
        onSubmitPost={handleCreatePost}
        onUpdatePost={handleUpdatePost}
      />

      <UserProfileModal
        isOpen={viewedProfile !== null}
        onClose={() => setViewedProfile(null)}
        user={viewedProfile || userProfile}
        isOwnProfile={(viewedProfile?.handle || userProfile.handle) === userProfile.handle}
        allPosts={posts}
        onSelectPost={(post) => {
          setViewedProfile(null);
          if (post.imageUrl) {
            setActiveImageView({ url: post.imageUrl, alt: post.caption });
          }
        }}
      />

      <ImageViewerModal
        imageUrl={activeImageView?.url || null}
        altText={activeImageView?.alt}
        isOpen={activeImageView !== null}
        onClose={() => setActiveImageView(null)}
      />
    </div>
  );
};

export default SocialFeed;
