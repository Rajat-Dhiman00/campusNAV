import React, { useState } from 'react';
import { Post } from './types';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  MapPin,
  Send,
  MoreHorizontal,
  ExternalLink,
  MessageSquare,
  Pencil,
  Trash2
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface PostCardProps {
  post: Post;
  currentUserHandle?: string;
  onLike: (postId: string) => void;
  onSave: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onLikeComment?: (postId: string, commentId: string) => void;
  onEditPost?: (post: Post) => void;
  onDeletePost?: (postId: string) => void;
  onHashtagClick?: (hashtag: string) => void;
  onImageClick?: (imageUrl: string, alt?: string) => void;
  onLocationClick?: (location: string) => void;
  onShareToMessenger?: (post: Post) => void;
  onAuthorClick?: (handle: string, post: Post) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  currentUserHandle = 'alex.devgan',
  onLike,
  onSave,
  onAddComment,
  onLikeComment,
  onEditPost,
  onDeletePost,
  onHashtagClick,
  onImageClick,
  onLocationClick,
  onShareToMessenger,
  onAuthorClick
}) => {
  const { language } = useLanguage();
  const [commentOpen, setCommentOpen] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [showHeartPop, setShowHeartPop] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const isOwnPost = post.authorHandle === currentUserHandle;

  const labels = {
    en: {
      shareMsg: 'Share to Messenger',
      copyLink: 'Copy Post Link',
      linkCopied: 'Link Copied!',
      navTo: 'Navigate to',
      editPost: 'Edit Post',
      deletePost: 'Delete Post',
      expandHint: 'Click to expand',
      noComments: 'No comments yet. Start the conversation!',
      commentPlaceholder: 'Add a comment on this campus post...',
      postBtn: 'Post',
      like: 'Like'
    },
    hi: {
      shareMsg: 'मैसेंजर में साझा करें',
      copyLink: 'पोस्ट लिंक कॉपी करें',
      linkCopied: 'लिंक कॉपी हुआ!',
      navTo: 'नेविगेट करें:',
      editPost: 'पोस्ट संपादित करें',
      deletePost: 'पोस्ट हटाएँ',
      expandHint: 'बड़ा करने के लिए क्लिक करें',
      noComments: 'अभी कोई टिप्पणी नहीं। बातचीत शुरू करें!',
      commentPlaceholder: 'इस कैंपस पोस्ट पर टिप्पणी जोड़ें...',
      postBtn: 'पोस्ट',
      like: 'पसंद'
    },
    pa: {
      shareMsg: 'ਮੈਸੇਂਜਰ ਵਿੱਚ ਸਾਂਝਾ ਕਰੋ',
      copyLink: 'ਪੋਸਟ ਲਿੰਕ ਕਾਪੀ ਕਰੋ',
      linkCopied: 'ਲਿੰਕ ਕਾਪੀ ਹੋਇਆ!',
      navTo: 'ਨੇਵੀਗੇਟ ਕਰੋ:',
      editPost: 'ਪੋਸਟ ਸੋਧੋ',
      deletePost: 'ਪੋਸਟ ਮਿਟਾਓ',
      expandHint: 'ਵੱਡਾ ਕਰਨ ਲਈ ਕਲਿੱਕ ਕਰੋ',
      noComments: 'ਅਜੇ ਕੋਈ ਟਿੱਪਣੀ ਨਹੀਂ। ਗੱਲਬਾਤ ਸ਼ੁਰੂ ਕਰੋ!',
      commentPlaceholder: 'ਇਸ ਕੈਂਪਸ ਪੋਸਟ ਤੇ ਟਿੱਪਣੀ ਲਿਖੋ...',
      postBtn: 'ਪੋਸਟ',
      like: 'ਪਸੰਦ'
    }
  }[language];

  const handleDoubleTap = () => {
    setShowHeartPop(true);
    if (!post.isLiked) {
      onLike(post.id);
    }
    setTimeout(() => setShowHeartPop(false), 900);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    onAddComment(post.id, newComment.trim());
    setNewComment('');
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => {
      setCopiedLink(false);
      setShowShareMenu(false);
    }, 1500);
  };

  // Highlight clickable hashtags and mentions
  const renderFormattedCaption = (caption: string) => {
    const words = caption.split(/(\s+)/);
    return words.map((token, idx) => {
      if (token.startsWith('#') && token.length > 1) {
        const cleanTag = token.replace(/[.,!?;:]+$/, '');
        const trailing = token.slice(cleanTag.length);
        return (
          <React.Fragment key={idx}>
            <button
              type="button"
              onClick={() => onHashtagClick && onHashtagClick(cleanTag)}
              className="text-orange-600 dark:text-orange-400 font-semibold hover:underline cursor-pointer inline"
            >
              {cleanTag}
            </button>
            {trailing}
          </React.Fragment>
        );
      }
      if (token.startsWith('@') && token.length > 1) {
        return (
          <span
            key={idx}
            className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
          >
            {token}
          </span>
        );
      }
      return <React.Fragment key={idx}>{token}</React.Fragment>;
    });
  };

  // Hashtags not already inline in caption
  const extraTags = post.hashtags.filter(
    (tag) => !post.caption.toLowerCase().includes(tag.toLowerCase())
  );

  return (
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow mb-6">
      {/* Post Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800/60">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onAuthorClick && onAuthorClick(post.authorHandle, post)}
            className="focus:outline-none group flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-orange-500/20 group-hover:ring-orange-500 transition-all">
              <img
                src={post.authorAvatar}
                alt={post.authorName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-orange-600 transition-colors">
                  {post.authorName}
                </span>
                {post.verified && (
                  <span className="w-3.5 h-3.5 rounded-full bg-orange-600 text-white text-[9px] font-bold flex items-center justify-center">
                    ✓
                  </span>
                )}
                {post.badge && (
                  <span className="text-[10px] font-semibold bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-full border border-orange-200/50 dark:border-orange-800/40">
                    {post.badge}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span>@{post.authorHandle}</span>
                <span>•</span>
                <span>{post.timestamp}</span>
              </div>
            </div>
          </button>
        </div>

        {/* Location & Options */}
        <div className="flex items-center gap-2">
          {post.location && (
            <button
              onClick={() => onLocationClick && onLocationClick(post.location)}
              className="flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-orange-50 hover:text-orange-600 dark:hover:bg-slate-700/80 px-2.5 py-1 rounded-full transition-colors"
              title={`View ${post.location} on Map`}
            >
              <MapPin size={12} className="text-orange-600" />
              <span className="max-w-[120px] md:max-w-[180px] truncate">{post.location}</span>
            </button>
          )}

          <div className="relative">
            <button
              onClick={() => setShowShareMenu((prev) => !prev)}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Post options"
            >
              <MoreHorizontal size={18} />
            </button>

            {showShareMenu && (
              <div className="absolute right-0 top-8 z-30 w-52 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 text-xs">
                <button
                  onClick={() => {
                    onShareToMessenger && onShareToMessenger(post);
                    setShowShareMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium"
                >
                  <MessageSquare size={14} className="text-emerald-600" /> {labels.shareMsg}
                </button>
                <button
                  onClick={handleCopyLink}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <ExternalLink size={14} /> {copiedLink ? labels.linkCopied : labels.copyLink}
                </button>
                {post.location && onLocationClick && (
                  <button
                    onClick={() => {
                      onLocationClick(post.location);
                      setShowShareMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    <MapPin size={14} className="text-orange-600" /> {labels.navTo} {post.location}
                  </button>
                )}
                {isOwnPost && onEditPost && (
                  <button
                    onClick={() => {
                      onEditPost(post);
                      setShowShareMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border-t border-slate-100 dark:border-slate-700"
                  >
                    <Pencil size={14} className="text-blue-600" /> {labels.editPost}
                  </button>
                )}
                {isOwnPost && onDeletePost && (
                  <button
                    onClick={() => {
                      onDeletePost(post.id);
                      setShowShareMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-semibold"
                  >
                    <Trash2 size={14} /> {labels.deletePost}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Caption Text */}
      <div className="px-4 pt-3 pb-2 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
        <p>{renderFormattedCaption(post.caption)}</p>
        {extraTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {extraTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onHashtagClick && onHashtagClick(tag)}
                className="text-xs font-semibold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40 hover:bg-orange-100 dark:hover:bg-orange-950/70 px-2 py-0.5 rounded-full transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Image / Media with Double-Click Like */}
      {post.imageUrl && (
        <div
          className="relative bg-slate-950 overflow-hidden cursor-pointer select-none group/media"
          onDoubleClick={handleDoubleTap}
          onClick={() => onImageClick && onImageClick(post.imageUrl!, post.imageAlt)}
        >
          <img
            src={post.imageUrl}
            alt={post.imageAlt || post.caption}
            className="w-full max-h-[520px] object-cover transition-transform duration-300 group-hover/media:scale-[1.01]"
          />

          {/* Heart Pop Animation on Double Tap */}
          {showHeartPop && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
              <div className="animate-ping absolute">
                <Heart size={90} className="text-rose-500 fill-rose-500 drop-shadow-lg" />
              </div>
              <Heart size={84} className="text-rose-500 fill-rose-500 drop-shadow-xl animate-bounce" />
            </div>
          )}

          <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm text-white/90 text-[10px] px-2 py-0.5 rounded-full pointer-events-none opacity-0 group-hover/media:opacity-100 transition-opacity">
            {labels.expandHint}
          </div>
        </div>
      )}

      {/* Action Buttons Bar */}
      <div className="px-4 py-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-4">
          {/* Like Button */}
          <button
            onClick={() => onLike(post.id)}
            className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 group focus:outline-none"
          >
            <div
              className={`p-1.5 rounded-full transition-transform active:scale-125 ${
                post.isLiked
                  ? 'text-rose-600 fill-rose-600 bg-rose-50 dark:bg-rose-950/40'
                  : 'text-slate-600 dark:text-slate-300 group-hover:bg-slate-100 dark:group-hover:bg-slate-800'
              }`}
            >
              <Heart
                size={20}
                className={post.isLiked ? 'fill-current text-rose-600' : ''}
              />
            </div>
            <span
              className={`text-xs font-semibold ${
                post.isLiked ? 'text-rose-600' : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {post.likesCount}
            </span>
          </button>

          {/* Comment Button */}
          <button
            onClick={() => setCommentOpen((prev) => !prev)}
            className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-orange-600 group focus:outline-none"
          >
            <div className="p-1.5 rounded-full group-hover:bg-slate-100 dark:group-hover:bg-slate-800 text-slate-600 dark:text-slate-300">
              <MessageCircle size={20} />
            </div>
            <span className="text-xs font-semibold">{post.commentsCount}</span>
          </button>

          {/* Share to Messenger */}
          <button
            onClick={() => onShareToMessenger && onShareToMessenger(post)}
            className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full focus:outline-none transition-colors"
            title={labels.shareMsg}
          >
            <Share2 size={19} />
          </button>
        </div>

        {/* Bookmark/Save Button */}
        <button
          onClick={() => onSave(post.id)}
          className={`p-1.5 rounded-full focus:outline-none transition-colors ${
            post.isSaved
              ? 'text-orange-600 bg-orange-50 dark:bg-orange-950/40'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title={post.isSaved ? 'Saved to bookmarks' : 'Save post'}
        >
          <Bookmark
            size={20}
            className={post.isSaved ? 'fill-current text-orange-600' : ''}
          />
        </button>
      </div>

      {/* Comment Drawer / Expandable List */}
      {commentOpen && (
        <div className="bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 p-4 transition-all">
          {post.comments.length > 0 ? (
            <div className="space-y-3 mb-4 max-h-56 overflow-y-auto pr-1">
              {post.comments.map((comment) => (
                <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                  <img
                    src={comment.authorAvatar}
                    alt={comment.authorName}
                    className="w-7 h-7 rounded-full object-cover flex-shrink-0 mt-0.5"
                  />
                  <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/60 rounded-xl p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {comment.authorName}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {comment.timestamp}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 mt-1">
                      {comment.text}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onLikeComment && onLikeComment(post.id, comment.id)}
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold transition-colors ${
                          comment.isLiked
                            ? 'text-rose-600'
                            : 'text-slate-400 hover:text-rose-500'
                        }`}
                      >
                        <Heart
                          size={12}
                          className={comment.isLiked ? 'fill-current text-rose-600' : ''}
                        />
                        <span>{comment.likes > 0 ? comment.likes : labels.like}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 text-center py-2 mb-2 italic">
              {labels.noComments}
            </p>
          )}

          {/* New Comment Input */}
          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={labels.commentPlaceholder}
              className="flex-1 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
            />
            <button
              type="submit"
              disabled={!newComment.trim()}
              className="px-3 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition-all shrink-0"
            >
              <Send size={13} />
              <span>{labels.postBtn}</span>
            </button>
          </form>
        </div>
      )}
    </article>
  );
};
