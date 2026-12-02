import React, { useState, useRef, useEffect } from 'react';
import { X, Image as ImageIcon, MapPin, Hash, Sparkles, UploadCloud } from 'lucide-react';
import { Post, UserProfile } from './types';
import { LPU_LOCATIONS, POPULAR_HASHTAGS, PRESET_CAMPUS_PHOTOS } from './socialData';
import { useLanguage } from '../../context/LanguageContext';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  editingPost?: Post | null;
  onSubmitPost: (post: Omit<Post, 'id' | 'likesCount' | 'commentsCount' | 'isLiked' | 'isSaved' | 'comments'>) => void;
  onUpdatePost?: (postId: string, updates: { caption: string; location: string; hashtags: string[]; imageUrl?: string }) => void;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  editingPost,
  onSubmitPost,
  onUpdatePost
}) => {
  const { language } = useLanguage();
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState(LPU_LOCATIONS[0]);
  const [imageUrl, setImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const labels = {
    en: {
      createTitle: 'Create Campus Post',
      editTitle: 'Edit Campus Post',
      subtitle: 'Share updates, events & moments with the LPU community',
      postingTo: 'Posting to Campus Social Feed',
      placeholder: "What's happening on campus today? (Tag #LPU, #OneWorld, #Block38...)",
      suggestedTags: 'Suggested Hashtags:',
      locationLabel: 'Campus Location Tag:',
      attachPhoto: 'Attach Campus Photo:',
      uploadDevice: 'Upload from device',
      cancel: 'Cancel',
      share: 'Share Post',
      saveChanges: 'Save Changes',
      publishing: 'Saving...'
    },
    hi: {
      createTitle: 'कैंपस पोस्ट बनाएँ',
      editTitle: 'कैंपस पोस्ट संपादित करें',
      subtitle: 'LPU समुदाय के साथ अपडेट और पल साझा करें',
      postingTo: 'कैंपस सोशल फ़ीड पर पोस्ट हो रहा है',
      placeholder: 'आज कैंपस में क्या हो रहा है? (#LPU, #OneWorld, #Block38 टैग करें...)',
      suggestedTags: 'सुझाए गए हैशटैग:',
      locationLabel: 'कैंपस लोकेशन टैग:',
      attachPhoto: 'कैंपस फोटो जोड़ें:',
      uploadDevice: 'डिवाइस से अपलोड करें',
      cancel: 'रद्द करें',
      share: 'पोस्ट साझा करें',
      saveChanges: 'बदलाव सहेजें',
      publishing: 'सहेजा जा रहा है...'
    },
    pa: {
      createTitle: 'ਕੈਂਪਸ ਪੋਸਟ ਬਣਾਓ',
      editTitle: 'ਕੈਂਪਸ ਪੋਸਟ ਸੋਧੋ',
      subtitle: 'LPU ਭਾਈਚਾਰੇ ਨਾਲ ਅੱਪਡੇਟ ਅਤੇ ਪਲ ਸਾਂਝੇ ਕਰੋ',
      postingTo: 'ਕੈਂਪਸ ਸੋਸ਼ਲ ਫੀਡ ਵਿੱਚ ਪੋਸਟ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ',
      placeholder: 'ਅੱਜ ਕੈਂਪਸ ਵਿੱਚ ਕੀ ਹੋ ਰਿਹਾ ਹੈ? (#LPU, #OneWorld, #Block38...)',
      suggestedTags: 'ਸੁਝਾਏ ਹੈਸ਼ਟੈਗ:',
      locationLabel: 'ਕੈਂਪਸ ਟਿਕਾਣਾ ਟੈਗ:',
      attachPhoto: 'ਕੈਂਪਸ ਫੋਟੋ ਲਗਾਓ:',
      uploadDevice: 'ਡਿਵਾਈਸ ਤੋਂ ਅੱਪਲੋਡ ਕਰੋ',
      cancel: 'ਰੱਦ ਕਰੋ',
      share: 'ਪੋਸਟ ਸਾਂਝੀ ਕਰੋ',
      saveChanges: 'ਤਬਦੀਲੀਆਂ ਸੰਭਾਲੋ',
      publishing: 'ਸੰਭਾਲਿਆ ਜਾ ਰਿਹਾ ਹੈ...'
    }
  }[language];

  useEffect(() => {
    if (isOpen && editingPost) {
      setCaption(editingPost.caption);
      setLocation(editingPost.location || LPU_LOCATIONS[0]);
      setImageUrl(editingPost.imageUrl || '');
    } else if (isOpen) {
      setCaption('');
      setLocation(LPU_LOCATIONS[0]);
      setImageUrl('');
    }
  }, [isOpen, editingPost]);

  if (!isOpen) return null;

  const handleHashtagClick = (tag: string) => {
    if (!caption.includes(tag)) {
      setCaption((prev) => (prev ? `${prev.trim()} ${tag}` : tag));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() && !imageUrl) return;

    setIsSubmitting(true);
    const foundTags = caption.match(/#[a-zA-Z0-9_]+/g) || [];
    const hashtags = Array.from(new Set([...foundTags, '#LPU']));

    if (editingPost && onUpdatePost) {
      setTimeout(() => {
        onUpdatePost(editingPost.id, {
          caption: caption.trim(),
          location,
          hashtags,
          imageUrl: imageUrl || undefined
        });
        setIsSubmitting(false);
        onClose();
      }, 250);
      return;
    }

    const newPostData = {
      authorName: currentUser.name,
      authorHandle: currentUser.handle,
      authorAvatar: currentUser.avatar,
      badge: "B.Tech CSE '26",
      verified: true,
      timestamp: 'Just now',
      location,
      caption: caption.trim(),
      hashtags,
      imageUrl: imageUrl || undefined,
      imageAlt: `${currentUser.name}'s campus post at ${location}`
    };

    setTimeout(() => {
      onSubmitPost(newPostData);
      setIsSubmitting(false);
      setCaption('');
      setImageUrl('');
      onClose();
    }, 250);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-4 sm:my-8 max-h-[92dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-600 flex items-center justify-center">
              <Sparkles size={16} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {editingPost ? labels.editTitle : labels.createTitle}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {labels.subtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Author Badge */}
          <div className="flex items-center gap-3">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-orange-500/20"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                  {currentUser.name}
                </span>
                <span className="text-[10px] bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-full font-medium">
                  {currentUser.regNo}
                </span>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {labels.postingTo}
              </span>
            </div>
          </div>

          {/* Caption Input */}
          <div>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={labels.placeholder}
              rows={4}
              className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 resize-none"
            />
          </div>

          {/* Hashtag Suggestions */}
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-2 font-medium">
              <Hash size={13} className="text-orange-500" />
              <span>{labels.suggestedTags}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_HASHTAGS.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  onClick={() => handleHashtagClick(tag)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                    caption.includes(tag)
                      ? 'bg-orange-50 dark:bg-orange-950/50 border-orange-400 text-orange-600 font-semibold'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-orange-300'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Location Selector */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <MapPin size={13} className="text-orange-600" />
              <span>{labels.locationLabel}</span>
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
            >
              {LPU_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  📍 {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Media Upload & Preset Picker */}
          <div>
            <label className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              <span className="flex items-center gap-1.5">
                <ImageIcon size={13} className="text-orange-600" />
                <span>{labels.attachPhoto}</span>
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[11px] text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <UploadCloud size={13} /> {labels.uploadDevice}
              </button>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Presets Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-3">
              {PRESET_CAMPUS_PHOTOS.map((preset) => (
                <button
                  type="button"
                  key={preset.label}
                  onClick={() => {
                    setImageUrl(preset.url);
                    setLocation(preset.location);
                  }}
                  className={`relative rounded-xl overflow-hidden aspect-video border-2 transition-all group ${
                    imageUrl === preset.url
                      ? 'border-orange-500 ring-2 ring-orange-500/30 scale-[1.03]'
                      : 'border-slate-200 dark:border-slate-700 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-end p-1 text-[9px] text-white font-medium leading-tight text-left">
                    {preset.label}
                  </div>
                </button>
              ))}
            </div>

            {/* Current Selected Image Preview */}
            {imageUrl && (
              <div className="relative rounded-xl overflow-hidden max-h-48 border border-slate-200 dark:border-slate-700">
                <img
                  src={imageUrl}
                  alt="Post preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-black transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {labels.cancel}
            </button>
            <button
              type="submit"
              disabled={(!caption.trim() && !imageUrl) || isSubmitting}
              className="px-6 py-2 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white shadow-md shadow-orange-600/20 transition-all flex items-center gap-1.5"
            >
              {isSubmitting ? labels.publishing : editingPost ? labels.saveChanges : labels.share}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
