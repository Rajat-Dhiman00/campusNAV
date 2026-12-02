import React, { useState, useEffect } from 'react';
import { X, Grid, Bookmark, Tag, Building, GraduationCap, Share2 } from 'lucide-react';
import { UserProfile, Post } from './types';
import { useLanguage } from '../../context/LanguageContext';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  isOwnProfile?: boolean;
  allPosts: Post[];
  onSelectPost?: (post: Post) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  isOwnProfile = true,
  allPosts,
  onSelectPost
}) => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'posts' | 'saved' | 'tagged'>('posts');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab('posts');
    }
  }, [isOpen, user.handle]);

  if (!isOpen) return null;

  const labels = {
    en: {
      shareProfile: 'Share Profile',
      copiedUrl: 'Copied URL!',
      posts: 'Posts',
      followers: 'Followers',
      following: 'Following',
      saved: 'Saved',
      tagged: 'Tagged',
      empty: 'posts to display.'
    },
    hi: {
      shareProfile: 'प्रोफ़ाइल साझा करें',
      copiedUrl: 'लिंक कॉपी हुआ!',
      posts: 'पोस्ट',
      followers: 'फ़ॉलोअर्स',
      following: 'फ़ॉलोइंग',
      saved: 'सहेजे गए',
      tagged: 'टैग किए गए',
      empty: 'पोस्ट उपलब्ध नहीं हैं।'
    },
    pa: {
      shareProfile: 'ਪ੍ਰੋਫਾਈਲ ਸਾਂਝਾ ਕਰੋ',
      copiedUrl: 'ਲਿੰਕ ਕਾਪੀ ਹੋਇਆ!',
      posts: 'ਪੋਸਟਾਂ',
      followers: 'ਫਾਲੋਅਰਜ਼',
      following: 'ਫਾਲੋਇੰਗ',
      saved: 'ਸੰਭਾਲੇ',
      tagged: 'ਟੈਗ ਕੀਤੇ',
      empty: 'ਪੋਸਟਾਂ ਉਪਲਬਧ ਨਹੀਂ ਹਨ।'
    }
  }[language];

  const userPosts = allPosts.filter((p) => p.authorHandle === user.handle);
  const savedPosts = allPosts.filter((p) => p.isSaved);
  const taggedPosts = allPosts.filter(
    (p) =>
      p.caption.toLowerCase().includes(`@${user.handle.toLowerCase()}`) ||
      p.comments.some((c) => c.text.toLowerCase().includes(`@${user.handle.toLowerCase()}`))
  );

  const displayedPosts =
    activeTab === 'posts' ? userPosts : activeTab === 'saved' ? savedPosts : taggedPosts;

  const handleShareProfile = () => {
    navigator.clipboard?.writeText(`https://lpu.connect/u/${user.handle}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-4 sm:my-6 max-h-[92dvh] overflow-y-auto">
        {/* Profile Header Banner */}
        <div className="h-28 bg-gradient-to-r from-orange-600 via-amber-500 to-rose-600 relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors z-10"
          >
            <X size={18} />
          </button>
        </div>

        {/* Profile Info Section */}
        <div className="px-6 pb-6 pt-0 relative">
          {/* Avatar and Top Actions */}
          <div className="flex items-end justify-between -mt-12 mb-4">
            <div className="relative">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white dark:border-slate-900 shadow-xl bg-white">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleShareProfile}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5"
              >
                <Share2 size={13} />
                <span>{copied ? labels.copiedUrl : labels.shareProfile}</span>
              </button>
            </div>
          </div>

          {/* Name & Academic Credentials */}
          <div className="space-y-1 mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {user.name}
              </h2>
              <span className="text-xs bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-full font-semibold">
                {user.regNo}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              @{user.handle}
            </p>

            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1">
                <GraduationCap size={13} className="text-orange-600" />
                {user.department}
              </span>
              <span className="flex items-center gap-1">
                <Building size={13} className="text-orange-600" />
                {user.hostel}
              </span>
            </div>
          </div>

          {/* Bio */}
          <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800 mb-4 leading-relaxed">
            {user.bio}
          </p>

          {/* Followers / Following Stats */}
          <div className="flex items-center justify-around py-3 border-y border-slate-100 dark:border-slate-800 mb-4 text-center">
            <div>
              <span className="block text-base font-bold text-slate-900 dark:text-slate-100">
                {userPosts.length}
              </span>
              <span className="text-[11px] text-slate-500">{labels.posts}</span>
            </div>
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />
            <div>
              <span className="block text-base font-bold text-slate-900 dark:text-slate-100">
                {user.followersCount}
              </span>
              <span className="text-[11px] text-slate-500">{labels.followers}</span>
            </div>
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />
            <div>
              <span className="block text-base font-bold text-slate-900 dark:text-slate-100">
                {user.followingCount}
              </span>
              <span className="text-[11px] text-slate-500">{labels.following}</span>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 mb-4">
            <button
              onClick={() => setActiveTab('posts')}
              className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                activeTab === 'posts'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <Grid size={14} /> {labels.posts} ({userPosts.length})
            </button>
            {isOwnProfile && (
              <button
                onClick={() => setActiveTab('saved')}
                className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                  activeTab === 'saved'
                    ? 'border-orange-600 text-orange-600'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <Bookmark size={14} /> {labels.saved} ({savedPosts.length})
              </button>
            )}
            <button
              onClick={() => setActiveTab('tagged')}
              className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                activeTab === 'tagged'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <Tag size={14} /> {labels.tagged} ({taggedPosts.length})
            </button>
          </div>

          {/* Grid View of Posts */}
          {displayedPosts.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
              {displayedPosts.map((post) => (
                <div
                  key={post.id}
                  onClick={() => onSelectPost && onSelectPost(post)}
                  className="relative group aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
                >
                  {post.imageUrl ? (
                    <img
                      src={post.imageUrl}
                      alt={post.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full p-2 bg-gradient-to-br from-orange-100 to-amber-50 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center text-center text-[10px] text-slate-700 dark:text-slate-300 font-medium line-clamp-4">
                      {post.caption}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 text-white text-xs font-bold">
                    <span>❤️ {post.likesCount}</span>
                    <span>💬 {post.commentsCount}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-slate-400">
              No {activeTab} {labels.empty}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
