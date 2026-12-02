import React, { useState } from 'react';
import { X, Users, Check, Search, Sparkles } from 'lucide-react';
import { CampusContact, ChatThread } from './types';
import { CAMPUS_CONTACTS, CHAT_PRESET_AVATARS } from './chatData';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateGroup: (newThread: ChatThread) => void;
}

const CATEGORIES: ('Academic' | 'Hostel' | 'Club' | 'Project')[] = [
  'Academic',
  'Hostel',
  'Club',
  'Project'
];

const PRESET_AVATARS = CHAT_PRESET_AVATARS;

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  isOpen,
  onClose,
  onCreateGroup
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'Academic' | 'Hostel' | 'Club' | 'Project'>('Academic');
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([
    CAMPUS_CONTACTS[0].id,
    CAMPUS_CONTACTS[2].id
  ]);
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const toggleContact = (id: string) => {
    setSelectedContactIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filteredContacts = CAMPUS_CONTACTS.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.department.toLowerCase().includes(search.toLowerCase()) ||
      c.role.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const selectedMembers = CAMPUS_CONTACTS.filter((c) =>
      selectedContactIds.includes(c.id)
    ).map((c) => c.name);

    const newThread: ChatThread = {
      id: `group-${Date.now()}`,
      type: 'group',
      name: name.trim(),
      avatar: selectedAvatar,
      category,
      membersCount: selectedMembers.length + 1,
      members: ['Alex Devgan', ...selectedMembers],
      unreadCount: 0,
      isPinned: false,
      isMuted: false,
      statusText: `${selectedMembers.length + 1} members`,
      lastMessage: {
        text: 'Group created by Alex Devgan',
        timestamp: 'Just now',
        senderName: 'System'
      },
      messages: [
        {
          id: `m-init-${Date.now()}`,
          senderId: 'system',
          senderName: 'Campus Connect',
          senderAvatar: selectedAvatar,
          timestamp: 'Just now',
          rawTime: Date.now(),
          text: `🎉 Welcome to ${name.trim()}! This campus group was created for ${category} collaboration at LPU.`,
          status: 'read',
          isOutgoing: false
        }
      ]
    };

    onCreateGroup(newThread);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-4 max-h-[90dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
              <Users size={17} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Create Campus Group
              </h3>
              <p className="text-[10px] text-slate-400">
                Create a study section, hostel, club or project group
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 overflow-y-auto flex-1">
          {/* Group Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Group Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. CSE Sec K22GF, Robotics Club, BH-4 Boys..."
              required
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Category
            </label>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    category === cat
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Preset Avatar Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Group Icon
            </label>
            <div className="flex items-center gap-3">
              {PRESET_AVATARS.map((av, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setSelectedAvatar(av)}
                  className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-transform ${
                    selectedAvatar === av
                      ? 'border-emerald-600 ring-2 ring-emerald-500/40 scale-105'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={av} alt="Avatar" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Members Selection */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Select Members ({selectedContactIds.length} chosen)
              </label>
              <span className="text-[10px] text-slate-400">
                {CAMPUS_CONTACTS.length} available
              </span>
            </div>

            {/* Member Search */}
            <div className="relative mb-2">
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search classmates or faculty..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
              />
            </div>

            {/* Member List */}
            <div className="max-h-40 overflow-y-auto space-y-1 pr-1 divide-y divide-slate-100 dark:divide-slate-800">
              {filteredContacts.map((contact) => {
                const isSelected = selectedContactIds.includes(contact.id);
                return (
                  <button
                    type="button"
                    key={contact.id}
                    onClick={() => toggleContact(contact.id)}
                    className="w-full flex items-center justify-between p-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <span className="block text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                          {contact.name}
                        </span>
                        <span className="block text-[10px] text-slate-400 truncate">
                          {contact.role}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'border border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {isSelected && <Check size={13} strokeWidth={3} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold shadow-md shadow-emerald-600/20"
            >
              Create Group
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
