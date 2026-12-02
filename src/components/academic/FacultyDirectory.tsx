import React, { useEffect, useState } from 'react';
import { 
  Search, 
  MapPin, 
  Mail, 
  Clock, 
  Navigation, 
  Share2, 
  GraduationCap, 
  Building2, 
  Check 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { facultyDirectory } from '../../data/lpuData';
import type { FacultyMember } from '../../types';

interface FacultyDirectoryProps {
  initialFilter?: string;
  onNavigateCabin?: (cabinCode: string, block?: string, nodeId?: string) => void;
  onShareCabin?: (faculty: FacultyMember) => void;
}

export const FacultyDirectory: React.FC<FacultyDirectoryProps> = ({ 
  initialFilter,
  onNavigateCabin,
  onShareCabin 
}) => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState(initialFilter || '');
  const [selectedSchool, setSelectedSchool] = useState<string>('All');
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyMember | null>(null);
  const [copiedId, setCopiedId] = useState<string | number | null>(null);

  useEffect(() => {
    if (initialFilter !== undefined) {
      setSearchQuery(initialFilter);
      setSelectedSchool('All');
    }
  }, [initialFilter]);

  const schools = [
    { id: 'All', label: t.allSchools },
    { id: 'CSE', label: t.schoolCse },
    { id: 'Business', label: t.schoolBusiness },
    { id: 'Law', label: t.schoolLaw },
    { id: 'EEE', label: t.schoolEee },
    { id: 'Pharmacy', label: t.schoolPharmacy },
    { id: 'Biotech', label: t.schoolBiotech }
  ];

  const filteredFaculty = facultyDirectory.filter((f) => {
    let matchesSchool = true;
    if (selectedSchool === 'CSE') {
      matchesSchool = f.school.includes('Computer Science') || f.cabinCode.startsWith('38-');
    } else if (selectedSchool === 'Business') {
      matchesSchool = f.school.includes('Business') || f.cabinCode.startsWith('32-');
    } else if (selectedSchool === 'Law') {
      matchesSchool = f.school.includes('Law') || f.cabinCode.startsWith('55-');
    } else if (selectedSchool === 'EEE') {
      matchesSchool = f.school.includes('Electronics') || f.school.includes('Electrical') || f.cabinCode.startsWith('28-');
    } else if (selectedSchool === 'Pharmacy') {
      matchesSchool = f.school.includes('Pharmaceutical') || f.department.includes('Pharmaceutical');
    } else if (selectedSchool === 'Biotech') {
      matchesSchool = f.school.includes('Bioengineering') || f.department.includes('Bioengineering');
    }

    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesSchool;

    const matchesQuery = 
      f.name.toLowerCase().includes(query) ||
      f.cabinCode.toLowerCase().includes(query) ||
      f.department.toLowerCase().includes(query) ||
      f.school.toLowerCase().includes(query) ||
      f.designation.toLowerCase().includes(query) ||
      f.specialization.some(s => s.toLowerCase().includes(query)) ||
      (f.researchAreas && f.researchAreas.some(r => r.toLowerCase().includes(query)));

    return matchesSchool && matchesQuery;
  });

  const handleCopyEmail = (e: React.MouseEvent, faculty: FacultyMember) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(faculty.email);
    setCopiedId(faculty.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleShare = (e: React.MouseEvent, faculty: FacultyMember) => {
    e.stopPropagation();
    if (onShareCabin) {
      onShareCabin(faculty);
    } else {
      navigator.clipboard?.writeText(`Faculty: ${faculty.name} | Cabin: ${faculty.cabinCode} (${faculty.office}) | Email: ${faculty.email}`);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 p-6 md:p-8 text-white shadow-xl">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm border border-white/20 mb-3">
            <GraduationCap size={14} />
            <span>{t.facultyBadge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t.facultyTitle}
          </h1>
          <p className="text-sm text-orange-100 mt-2 leading-relaxed">
            {t.facultySub}
          </p>
        </div>
      </div>

      {/* Search & School Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchFaculty}
            className="w-full pl-11 pr-16 py-3 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-sm"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {t.clear}
            </button>
          )}
        </div>

        {/* School Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {schools.map((school) => (
            <button
              key={school.id}
              onClick={() => setSelectedSchool(school.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedSchool === school.id
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                  : 'bg-white dark:bg-slate-850 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 hover:border-orange-500/40'
              }`}
            >
              <Building2 size={13} className={selectedSchool === school.id ? 'text-white' : 'text-slate-400'} />
              <span>{school.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Faculty Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredFaculty.map((faculty) => (
          <div 
            key={faculty.id}
            onClick={() => setSelectedFaculty(faculty)}
            className="group cursor-pointer relative overflow-hidden rounded-3xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 hover:border-orange-500/50 p-5 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              {/* Card Header */}
              <div className="flex items-start gap-4 mb-4">
                <div className="relative shrink-0">
                  <img 
                    src={faculty.avatar} 
                    alt={faculty.name} 
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-100 dark:ring-slate-700 group-hover:ring-orange-500/40 transition-all shadow-md"
                  />
                  <span className="absolute -bottom-1 -right-1 bg-emerald-500 border-2 border-white dark:border-slate-850 w-3.5 h-3.5 rounded-full" title="On Campus" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                      {faculty.name}
                    </h3>
                  </div>
                  <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 truncate">
                    {faculty.designation}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {faculty.department}
                  </p>
                </div>
              </div>

              {/* Cabin & Office Hours Meta */}
              <div className="space-y-2 py-3 border-y border-slate-100 dark:border-slate-800/80 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <MapPin size={13} className="text-orange-500" />
                    <span>{t.cabin}:</span>
                  </span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200 bg-orange-50 dark:bg-orange-950/40 px-2 py-0.5 rounded-md border border-orange-500/20">
                    {faculty.cabinCode}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Building2 size={13} className="text-slate-400" />
                    <span>{t.officeLabel}</span>
                  </span>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 text-right truncate max-w-[160px]">
                    {faculty.office}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} className="text-slate-400" />
                    <span>{t.officeHours}:</span>
                  </span>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 text-right">
                    {faculty.officeHours}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Mail size={13} className="text-slate-400" />
                    <span>{t.email}:</span>
                  </span>
                  <button 
                    onClick={(e) => handleCopyEmail(e, faculty)}
                    className="text-[11px] font-mono text-slate-600 dark:text-slate-300 hover:text-orange-500 flex items-center gap-1"
                    title="Click to copy email"
                  >
                    <span className="truncate max-w-[150px]">{faculty.email}</span>
                    {copiedId === faculty.id ? <Check size={11} className="text-emerald-500" /> : null}
                  </button>
                </div>
              </div>

              {/* Specialization Tags */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {faculty.specialization.slice(0, 3).map((tag, i) => (
                  <span 
                    key={i}
                    className="px-2 py-0.5 rounded-lg text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons: Navigate to Cabin & Share Cabin Pin */}
            <div className="flex items-center gap-2 pt-4 mt-3 border-t border-slate-100 dark:border-slate-800">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  const blockCode = faculty.cabinCode.split('-')[0] || '38';
                  onNavigateCabin?.(faculty.cabinCode, blockCode, faculty.nodeId);
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shadow-md shadow-orange-600/20 hover:shadow-orange-600/40 transition-all flex items-center justify-center gap-1.5"
                title={`Open Navigation for Cabin ${faculty.cabinCode}`}
              >
                <Navigation size={13} />
                <span>{t.navigateToCabin}</span>
              </button>

              <button 
                onClick={(e) => handleShare(e, faculty)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-orange-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-orange-600 transition-colors"
                title={t.shareCabin}
              >
                <Share2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredFaculty.length === 0 && (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-400">
          <GraduationCap size={40} className="mx-auto mb-3 opacity-40" />
          <p className="text-base font-semibold text-slate-700 dark:text-slate-300">{t.noFacultyFound}</p>
          <p className="text-xs text-slate-500 mt-1">{t.noFacultySub}</p>
        </div>
      )}

      {/* Faculty Detail Modal */}
      {selectedFaculty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-850 w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-700 relative">
            <button 
              onClick={() => setSelectedFaculty(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600"
            >
              ✕
            </button>

            <div className="flex items-center gap-4 mb-4">
              <img 
                src={selectedFaculty.avatar} 
                alt={selectedFaculty.name} 
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-orange-500/40 shadow-lg"
              />
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedFaculty.name}
                </h2>
                <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                  {selectedFaculty.designation}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedFaculty.department}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {selectedFaculty.qualifications}
                </p>
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs mb-5">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.cabin}:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200 bg-orange-100 dark:bg-orange-950/60 px-2 py-0.5 rounded">
                  {selectedFaculty.cabinCode} ({selectedFaculty.office})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.officeHours}:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">{selectedFaculty.officeHours}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.email}:</span>
                <a href={`mailto:${selectedFaculty.email}`} className="text-orange-600 dark:text-orange-400 underline">
                  {selectedFaculty.email}
                </a>
              </div>
              {selectedFaculty.phone && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t.phone}:</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{selectedFaculty.phone}</span>
                </div>
              )}
            </div>

            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                {t.researchInterests}
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedFaculty.specialization.map((spec, i) => (
                  <span 
                    key={i}
                    className="px-2.5 py-1 rounded-xl text-xs font-medium bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-500/20"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={() => {
                  const fac = selectedFaculty;
                  setSelectedFaculty(null);
                  const blockCode = fac.cabinCode.split('-')[0] || '38';
                  onNavigateCabin?.(fac.cabinCode, blockCode, fac.nodeId);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shadow-lg shadow-orange-600/30 transition-all flex items-center justify-center gap-2"
              >
                <Navigation size={15} />
                <span>{t.navigateToCabin}</span>
              </button>
              <button 
                onClick={() => setSelectedFaculty(null)}
                className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
