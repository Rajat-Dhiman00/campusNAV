import React from 'react';
import { X, ZoomIn, Download, ExternalLink } from 'lucide-react';

interface ImageViewerModalProps {
  imageUrl: string | null;
  altText?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ImageViewerModal: React.FC<ImageViewerModalProps> = ({
  imageUrl,
  altText,
  isOpen,
  onClose
}) => {
  if (!isOpen || !imageUrl) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/95 backdrop-blur-md p-4">
      {/* Background click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Controls */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-3">
        <a
          href={imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          title="Open original image"
        >
          <ExternalLink size={18} />
        </a>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          title="Close"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main Image View */}
      <div className="relative z-10 max-w-4xl max-h-[90vh] flex flex-col items-center justify-center">
        <img
          src={imageUrl}
          alt={altText || 'Campus Media'}
          className="max-h-[85vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl select-none"
        />
        {altText && (
          <p className="mt-3 text-xs text-slate-300 bg-black/60 px-4 py-1.5 rounded-full backdrop-blur-md">
            {altText}
          </p>
        )}
      </div>
    </div>
  );
};
