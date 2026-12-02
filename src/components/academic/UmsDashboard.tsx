import React, { useEffect, useMemo, useState } from 'react';
import { 
  GraduationCap, 
  Calendar, 
  Clock, 
  MapPin, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  ChevronRight, 
  UserCheck, 
  Bell, 
  Navigation, 
  Sparkles,
  Download,
  ShieldAlert,
  Calculator,
  Ticket,
  MessageSquarePlus,
  ClipboardCheck,
  Printer,
  Send,
  Receipt,
  Award,
  Check
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { 
  currentStudent, 
  enrolledCourses, 
  studentTimetable, 
  academicNotices, 
  dutyLeaveRequests,
  examSeatingPlan,
  initialRmsTickets,
  findRoomByCode 
} from '../../data/lpuData';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../../lib/storage';
import type { 
  TimetableSlot, 
  AcademicNotice, 
  DutyLeaveRequest, 
  RmsTicket,
  AuthSession 
} from '../../types';

interface UmsDashboardProps {
  onNavigateRoom?: (roomCode: string, buildingCode?: string) => void;
  onNavigateFaculty?: (facultyName: string) => void;
  onNavigateMap?: () => void;
  initialNoticeId?: string | null;
  onNoticeOpened?: () => void;
  currentUser?: AuthSession | null;
}

type UmsSubTab = 'overview' | 'exams' | 'rms' | 'duty-leave';

export const UmsDashboard: React.FC<UmsDashboardProps> = ({ 
  onNavigateRoom, 
  onNavigateFaculty,
  initialNoticeId,
  onNoticeOpened,
  currentUser
}) => {
  const { t } = useLanguage();
  const [subTab, setSubTab] = useState<UmsSubTab>('overview');
  const [activeDay, setActiveDay] = useState<string>('Monday');
  const [selectedNotice, setSelectedNotice] = useState<AcademicNotice | null>(null);
  const [noticeFilter, setNoticeFilter] = useState<string>('All');
  const [calcMissed, setCalcMissed] = useState<number>(0);
  const [calcAttended, setCalcAttended] = useState<number>(2);

  // Printable Modals
  const [showGradeCard, setShowGradeCard] = useState(false);
  const [showFeeReceipt, setShowFeeReceipt] = useState(false);
  const [showHallTicket, setShowHallTicket] = useState(false);

  // Persistent RMS Tickets
  const [rmsTickets, setRmsTickets] = useState<RmsTicket[]>(() =>
    getStorageItem<RmsTicket[]>(STORAGE_KEYS.RMS_TICKETS, initialRmsTickets)
  );
  const [rmsCategory, setRmsCategory] = useState<RmsTicket['category']>('Academic');
  const [rmsPriority, setRmsPriority] = useState<RmsTicket['priority']>('Normal');
  const [rmsSubject, setRmsSubject] = useState('');
  const [rmsDescription, setRmsDescription] = useState('');

  // Persistent Duty Leave Requests
  const [dutyLeaves, setDutyLeaves] = useState<DutyLeaveRequest[]>(() =>
    getStorageItem<DutyLeaveRequest[]>(STORAGE_KEYS.DUTY_LEAVES, dutyLeaveRequests)
  );
  const [dlEventName, setDlEventName] = useState('');
  const [dlDate, setDlDate] = useState('2026-12-04');
  const [dlReason, setDlReason] = useState('');
  const [dlSelectedCourses, setDlSelectedCourses] = useState<string[]>(['CSE316', 'INT219']);

  useEffect(() => {
    setStorageItem(STORAGE_KEYS.RMS_TICKETS, rmsTickets);
  }, [rmsTickets]);

  useEffect(() => {
    setStorageItem(STORAGE_KEYS.DUTY_LEAVES, dutyLeaves);
  }, [dutyLeaves]);

  useEffect(() => {
    if (initialNoticeId) {
      const found = academicNotices.find((n) => n.id === initialNoticeId);
      if (found) {
        setSubTab('overview');
        setSelectedNotice(found);
      }
      onNoticeOpened?.();
    }
  }, [initialNoticeId, onNoticeOpened]);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayDisplayMap: Record<string, string> = {
    Monday: t.mon,
    Tuesday: t.tue,
    Wednesday: t.wed,
    Thursday: t.thu,
    Friday: t.fri,
    Saturday: t.sat
  };

  const currentDaySlots: TimetableSlot[] = (studentTimetable as Record<string, TimetableSlot[]>)[activeDay] || [];

  const filteredNotices = academicNotices.filter((notice) => {
    if (noticeFilter === 'All') return true;
    return notice.category.toLowerCase() === noticeFilter.toLowerCase();
  });

  const overallAttendancePct = useMemo(() => {
    const totals = enrolledCourses.reduce(
      (acc, c) => ({
        attended: acc.attended + c.attendance.attended,
        total: acc.total + c.attendance.total
      }),
      { attended: 0, total: 0 }
    );
    if (totals.total === 0) return currentStudent.overallAttendance;
    return Number(((totals.attended / totals.total) * 100).toFixed(1));
  }, []);

  const warningCourses = enrolledCourses.filter(c => c.attendance.percentage < 75);
  const primaryWarningCourse = warningCourses[0] || enrolledCourses[1];
  const projectedAttended = primaryWarningCourse.attendance.attended + calcAttended;
  const projectedTotal = primaryWarningCourse.attendance.total + calcAttended + calcMissed;
  const projectedPercentage = projectedTotal > 0 ? ((projectedAttended / projectedTotal) * 100).toFixed(1) : '0.0';

  const displayName = currentUser?.isAuthenticated ? currentUser.name : currentStudent.name;
  const displayRegNo = currentUser?.isAuthenticated ? currentUser.regNo : currentStudent.regNo;
  const displayAvatar = currentUser?.isAuthenticated ? currentUser.avatar : currentStudent.avatar;

  const handleRmsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rmsSubject.trim() || !rmsDescription.trim()) return;
    const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const newTicket: RmsTicket = {
      id: `RMS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      category: rmsCategory,
      subject: rmsSubject.trim(),
      description: rmsDescription.trim(),
      status: 'Open',
      priority: rmsPriority,
      createdAt: now,
      updatedAt: now,
      assignedTo: `${rmsCategory} Coordinator (LPU UMS)`
    };
    setRmsTickets([newTicket, ...rmsTickets]);
    setRmsSubject('');
    setRmsDescription('');
  };

  const handleDlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dlEventName.trim() || !dlReason.trim()) return;
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const newDl: DutyLeaveRequest = {
      id: `dl-${Date.now()}`,
      date: dlDate,
      eventName: dlEventName.trim(),
      reason: dlReason.trim(),
      status: 'pending',
      courseCodes: dlSelectedCourses.length > 0 ? dlSelectedCourses : ['CSE316'],
      appliedDate: today
    };
    setDutyLeaves([newDl, ...dutyLeaves]);
    setDlEventName('');
    setDlReason('');
  };

  const toggleDlCourse = (code: string) => {
    setDlSelectedCourses((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const triggerCircularDownload = (notice: AcademicNotice) => {
    const content = `LOVELY PROFESSIONAL UNIVERSITY\nOfficial Campus e-Notice Circular\n\nTitle: ${notice.title}\nCategory: ${notice.category}\nDate: ${notice.date}\nPublished By: ${notice.publishedBy}\n\n${notice.content}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${notice.id}-LPU-Circular.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const noticeCategoryLabels: Record<string, string> = {
    All: t.filterAll,
    Examination: t.filterExams,
    Academic: t.filterAcademic,
    Placement: t.filterPlacements,
    Events: t.filterFests,
    General: t.filterGeneral
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner: LPU UMS Profile Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 p-6 md:p-8 text-white shadow-2xl border border-white/10">
        <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-gradient-to-br from-orange-500/25 to-amber-500/0 blur-3xl pointer-events-none" />
        <div className="absolute right-8 bottom-0 opacity-10 hidden lg:block pointer-events-none">
          <GraduationCap size={240} />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative">
              <img 
                src={displayAvatar} 
                alt={displayName} 
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-orange-500/40 shadow-xl"
              />
              <span className="absolute -bottom-1 -right-1 bg-emerald-500 border-2 border-slate-900 w-5 h-5 rounded-full" title="Active Student" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-500/20 text-orange-400 border border-orange-500/30">
                  B.Tech CSE · {t.semester}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-slate-200">
                  {t.section}: {currentStudent.section}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-slate-200">
                  {t.rollNo}: {currentStudent.rollNo}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-slate-200">
                  {currentStudent.hostel.split(',')[0]}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                {displayName}
                <Sparkles className="text-amber-400 w-5 h-5 inline-block" />
              </h1>

              <p className="text-sm text-slate-300 mt-1 max-w-xl">
                {currentStudent.program} · <span className="text-orange-300 font-semibold">{currentStudent.specialization}</span>
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-300">
                <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-white/5">
                  <span className="text-slate-400">{t.registrationNo}:</span>
                  <span className="font-mono font-bold text-white">{displayRegNo}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-white/5">
                  <span className="text-slate-400">{t.cgpa}:</span>
                  <span className="font-bold text-emerald-400">{currentStudent.cgpa}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-white/5">
                  <span className="text-slate-400">{t.tgpa}:</span>
                  <span className="font-bold text-amber-300">{currentStudent.tgpa}</span>
                </div>
                <button 
                  onClick={() => onNavigateRoom?.("38-402", "38")}
                  className="flex items-center gap-1.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 px-2.5 py-1 rounded-lg border border-orange-500/20 transition-all"
                  title="Click to navigate to Mentor's cabin (38-402)"
                >
                  <UserCheck size={13} />
                  <span>{t.mentor}: {currentStudent.mentorName} ({currentStudent.mentorCabin.split('·')[2]?.trim() || "38-402"})</span>
                  <Navigation size={11} className="text-orange-400" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Stats & Document Modals */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between w-full lg:w-auto gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/10">
            <div className="text-left sm:text-right">
              <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block">
                {t.overallAttendance}
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-emerald-400">
                  {overallAttendancePct}%
                </span>
                <span className="text-xs text-emerald-300 font-medium bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  {t.healthyAttendance}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button 
                onClick={() => setShowGradeCard(true)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm border border-white/10 transition-all flex items-center gap-1.5"
              >
                <Award size={13} />
                <span>{t.downloadGradeCard}</span>
              </button>
              <button 
                onClick={() => setShowFeeReceipt(true)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-orange-600 hover:bg-orange-500 text-white shadow-lg shadow-orange-600/30 transition-all flex items-center gap-1.5"
              >
                <Receipt size={13} />
                <span>{t.feeReceipt}</span>
              </button>
              <button 
                onClick={() => setShowHallTicket(true)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-1.5"
              >
                <Ticket size={13} />
                <span>{t.hallTicket}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* UMS Workflow Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'overview', label: t.umsTabOverview, icon: Calendar },
          { id: 'exams', label: t.umsTabExams, icon: Ticket, badge: String(examSeatingPlan.length) },
          { id: 'rms', label: t.umsTabRms, icon: MessageSquarePlus, badge: String(rmsTickets.length) },
          { id: 'duty-leave', label: t.umsTabDutyLeave, icon: ClipboardCheck, badge: String(dutyLeaves.length) }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as UmsSubTab)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 border ${
                active
                  ? 'bg-orange-600 text-white border-orange-600 shadow-lg shadow-orange-600/25'
                  : 'bg-white dark:bg-slate-850 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-orange-500/40'
              }`}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: OVERVIEW & TIMETABLE */}
      {subTab === 'overview' && (
        <div className="space-y-8">
          {/* Attendance Warning Alert Banner */}
          {warningCourses.length > 0 && (
            <div className="rounded-2xl border-2 border-red-500/40 bg-gradient-to-r from-red-50 via-red-50/70 to-orange-50/70 dark:from-red-950/40 dark:via-red-900/20 dark:to-orange-950/30 p-5 shadow-xl backdrop-blur-md">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 border border-red-500/30 animate-pulse">
                    <ShieldAlert size={26} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-red-700 dark:text-red-300">
                        {t.attendanceWarningTitle}
                      </h3>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider bg-red-600 text-white uppercase">
                        {t.actionRequired}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
                      {t.attendanceWarningMsg}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                      {warningCourses.map((wc) => (
                        <span key={wc.code} className="text-red-600 dark:text-red-400 font-bold bg-red-100/70 dark:bg-red-950/50 px-2 py-0.5 rounded-md">
                          {wc.code}: {wc.attendance.attended}/{wc.attendance.total} ({wc.attendance.percentage}%) · Need {wc.attendance.classesNeededFor75}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Interactive Attendance Simulator (with both Attend & Miss controls) */}
                <div className="w-full md:w-auto bg-white/90 dark:bg-slate-900/80 p-3.5 rounded-xl border border-red-500/20 text-xs shrink-0 shadow-sm">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200 mb-2">
                    <Calculator size={14} className="text-orange-500" />
                    <span>{primaryWarningCourse.code} {t.recoverySimulator}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div>
                      <label className="text-[10px] text-slate-500 block">{t.attendNext}</label>
                      <div className="flex items-center gap-1 mt-0.5">
                        <button 
                          onClick={() => setCalcAttended(Math.max(0, calcAttended - 1))}
                          className="w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 font-bold flex items-center justify-center hover:bg-orange-500 hover:text-white transition-colors"
                        >
                          -
                        </button>
                        <span className="font-mono font-bold w-4 text-center">{calcAttended}</span>
                        <button 
                          onClick={() => setCalcAttended(calcAttended + 1)}
                          className="w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 font-bold flex items-center justify-center hover:bg-orange-500 hover:text-white transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-500 block">{t.missNext}</label>
                      <div className="flex items-center gap-1 mt-0.5">
                        <button 
                          onClick={() => setCalcMissed(Math.max(0, calcMissed - 1))}
                          className="w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 font-bold flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
                        >
                          -
                        </button>
                        <span className="font-mono font-bold w-4 text-center">{calcMissed}</span>
                        <button 
                          onClick={() => setCalcMissed(calcMissed + 1)}
                          className="w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 font-bold flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
                    <div>
                      <span className="text-[10px] text-slate-500 block">{t.projected}</span>
                      <span className={`text-base font-extrabold ${Number(projectedPercentage) >= 75 ? 'text-emerald-500' : 'text-red-500'}`}>
                        {projectedPercentage}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Course Attendance Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle2 className="text-orange-500" size={20} />
                  {t.attendanceOverview}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.attendanceSub}
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {t.minCriteriaLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {enrolledCourses.map((course) => {
                const isWarning = course.attendance.percentage < 75;
                const isMarginal = course.attendance.percentage >= 75 && course.attendance.percentage < 80;

                return (
                  <div 
                    key={course.code}
                    className={`group relative overflow-hidden rounded-2xl p-4 transition-all duration-200 border ${
                      isWarning 
                        ? 'bg-red-50/80 dark:bg-red-950/20 border-red-300 dark:border-red-900/60 shadow-lg shadow-red-500/5' 
                        : 'bg-white dark:bg-slate-850 border-slate-200/80 dark:border-slate-800 hover:border-orange-500/40 shadow-sm hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <span className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400">
                          {course.code}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                          {course.name}
                        </h3>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        isWarning 
                          ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 animate-pulse' 
                          : isMarginal 
                            ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                            : 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                      }`}>
                        {course.attendance.percentage}%
                      </span>
                    </div>

                    <div className="mt-3">
                      <div className="w-full bg-slate-100 dark:bg-slate-700/60 rounded-full h-2.5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            isWarning 
                              ? 'bg-gradient-to-r from-red-600 to-rose-500' 
                              : isMarginal 
                                ? 'bg-gradient-to-r from-amber-500 to-orange-500' 
                                : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                          }`}
                          style={{ width: `${Math.min(100, course.attendance.percentage)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-2.5">
                      <span>{course.attendance.attended} / {course.attendance.total} {t.classesAttended}</span>
                      <span className="font-medium text-slate-600 dark:text-slate-300">
                        {course.credits} {t.creditsLabel} · {course.facultyName.split(' ')[0]}
                      </span>
                    </div>

                    {isWarning && (
                      <div className="mt-2 text-[11px] font-semibold text-red-600 dark:text-red-400 flex items-center gap-1">
                        <AlertTriangle size={12} />
                        <span>{t.shortfallNeedPrefix} {course.attendance.classesNeededFor75} {t.shortfallNeedSuffix}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Student Timetable */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="text-orange-500" size={20} />
                  {t.timetable}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.timetableSub}
                </p>
              </div>

              <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto">
                {days.map((day) => (
                  <button
                    key={day}
                    onClick={() => setActiveDay(day)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      activeDay === day
                        ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {dayDisplayMap[day]}
                  </button>
                ))}
              </div>
            </div>

            {currentDaySlots.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-400">
                <Calendar size={36} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm font-medium">{t.noClasses}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentDaySlots.map((slot, index) => {
                  const roomInfo = findRoomByCode(slot.roomCode);
                  const typeLabel =
                    slot.type === 'lab'
                      ? t.practical
                      : slot.type === 'tutorial'
                        ? t.tutorial
                        : t.lecture;

                  return (
                    <div 
                      key={slot.id}
                      className="relative group overflow-hidden rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 hover:border-orange-500/50 p-5 shadow-sm hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold text-xs border border-orange-500/20">
                            {index + 1}
                          </span>
                          <div>
                            <span className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400">
                              {slot.courseCode}
                            </span>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                              {slot.courseName}
                            </h4>
                          </div>
                        </div>

                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          slot.type === 'lab'
                            ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300'
                            : slot.type === 'tutorial'
                              ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                              : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        }`}>
                          {typeLabel}
                        </span>
                      </div>

                      <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-1">
                        <div className="flex items-center gap-2">
                          <Clock size={13} className="text-slate-400" />
                          <span>{slot.timeFormatted}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <UserCheck size={13} className="text-slate-400" />
                          <button 
                            onClick={() => onNavigateFaculty?.(slot.facultyName)}
                            className="hover:text-orange-500 hover:underline transition-colors text-left"
                          >
                            {slot.facultyName} ({t.cabin}: {slot.facultyCabin})
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                          <button 
                            onClick={() => onNavigateRoom?.(slot.roomCode, slot.buildingCode)}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/40 dark:hover:bg-orange-900/50 text-orange-700 dark:text-orange-300 font-bold border border-orange-500/30 group-hover:border-orange-500 transition-all text-xs"
                            title={roomInfo ? `${roomInfo.name}` : `Navigate to Room ${slot.roomCode}`}
                          >
                            <MapPin size={14} className="text-orange-600 dark:text-orange-400 animate-bounce" />
                            <span>{t.room}: <strong className="font-mono text-slate-900 dark:text-white">{slot.roomCode}</strong></span>
                            <span className="text-[10px] text-slate-400">
                              (Block {slot.buildingCode})
                            </span>
                          </button>

                          <button
                            onClick={() => onNavigateRoom?.(slot.roomCode, slot.buildingCode)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-orange-500 hover:text-white dark:bg-slate-800 dark:hover:bg-orange-500 text-slate-600 dark:text-slate-300 transition-colors"
                            title={t.navigateRoom}
                          >
                            <Navigation size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Campus e-Notices Feed */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Bell className="text-orange-500" size={20} />
                  {t.noticesTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.noticesSub}
                </p>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {['All', 'Examination', 'Academic', 'Placement', 'Events', 'General'].map((category) => (
                  <button
                    key={category}
                    onClick={() => setNoticeFilter(category)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      noticeFilter === category
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {noticeCategoryLabels[category] || category}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredNotices.map((notice) => (
                <div 
                  key={notice.id}
                  onClick={() => setSelectedNotice(notice)}
                  className="cursor-pointer group rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 hover:border-orange-500/50 p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        notice.urgency === 'high'
                          ? 'bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400'
                          : 'bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400'
                      }`}>
                        {noticeCategoryLabels[notice.category] || notice.category}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {notice.date}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-2">
                      {notice.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {notice.content}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-orange-600 dark:text-orange-400">
                    <span className="flex items-center gap-1">
                      {t.viewDetails}
                      <ChevronRight size={13} className="group-hover:translate-x-1 transition-transform" />
                    </span>
                    <span className="text-[11px] text-slate-400 font-normal truncate max-w-[140px]">
                      {notice.publishedBy}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: EXAM SEATING PLAN & HALL TICKET */}
      {subTab === 'exams' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Ticket className="text-orange-500" size={20} />
                {t.examSeatingTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.examSeatingSub}
              </p>
            </div>
            <button
              onClick={() => setShowHallTicket(true)}
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shadow-md flex items-center gap-2 self-start sm:self-auto"
            >
              <Printer size={14} />
              <span>{t.viewHallTicket}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {examSeatingPlan.map((seat) => (
              <div
                key={seat.id}
                className="rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm hover:border-orange-500/40 transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400">
                      {seat.courseCode} · {seat.examType}
                    </span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full">
                      {seat.seatNumber}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {seat.courseName}
                  </h3>
                  <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t.examDate}:</span>
                      <span className="font-semibold">{seat.examDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t.examTime}:</span>
                      <span className="font-semibold">{seat.examTime} ({t.reportingTime}: {seat.reportingTime})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t.examHall}:</span>
                      <span className="font-mono font-bold text-orange-600 dark:text-orange-400">
                        {seat.roomCode} ({seat.buildingName})
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onNavigateRoom?.(seat.roomCode, seat.buildingCode)}
                  className="w-full py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shadow-md shadow-orange-600/20 flex items-center justify-center gap-2 transition-colors"
                >
                  <Navigation size={14} />
                  <span>{t.navigateToExamHall} ({seat.roomCode})</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: RMS (RELATIONSHIP MANAGEMENT SYSTEM) */}
      {subTab === 'rms' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Raise RMS Ticket Form */}
          <form
            onSubmit={handleRmsSubmit}
            className="lg:col-span-1 rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4 h-fit"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquarePlus className="text-orange-500" size={18} />
                {t.rmsTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t.rmsSub}
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                {t.rmsCategory}
              </label>
              <select
                value={rmsCategory}
                onChange={(e) => setRmsCategory(e.target.value as RmsTicket['category'])}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                {['Academic', 'Hostel', 'IT & Wi-Fi', 'Examination', 'Accounts & Fee', 'Transport'].map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Priority
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Normal', 'High', 'Urgent'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setRmsPriority(p)}
                    className={`py-1.5 rounded-lg text-xs font-bold border ${
                      rmsPriority === p
                        ? 'bg-orange-600 text-white border-orange-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                {t.rmsSubject}
              </label>
              <input
                type="text"
                required
                value={rmsSubject}
                onChange={(e) => setRmsSubject(e.target.value)}
                placeholder="e.g. INT219 Duty Leave Attendance Sync"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                {t.rmsDescription}
              </label>
              <textarea
                rows={3}
                required
                value={rmsDescription}
                onChange={(e) => setRmsDescription(e.target.value)}
                placeholder="Describe your query clearly with dates or room codes..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-colors"
            >
              <Send size={14} />
              <span>{t.rmsSubmit}</span>
            </button>
          </form>

          {/* Submitted Tickets List */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.rmsMyTickets} ({rmsTickets.length})
            </h3>

            {rmsTickets.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
                {t.rmsNoTickets}
              </div>
            ) : (
              rmsTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-orange-600 dark:text-orange-400">
                        {ticket.id}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {ticket.category}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                        {ticket.priority}
                      </span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      ticket.status === 'Resolved'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : ticket.status === 'In Progress'
                          ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                          : 'bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300'
                    }`}>
                      {ticket.status}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {ticket.subject}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {ticket.description}
                  </p>

                  {ticket.responseNote && (
                    <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-500/20 text-xs text-emerald-800 dark:text-emerald-300">
                      <strong>Official Response:</strong> {ticket.responseNote}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>Assigned: {ticket.assignedTo}</span>
                    <span>Updated: {ticket.updatedAt}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: DUTY LEAVE (DL) PORTAL */}
      {subTab === 'duty-leave' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleDlSubmit}
            className="lg:col-span-1 rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4 h-fit"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ClipboardCheck className="text-orange-500" size={18} />
                {t.dlTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t.dlSub}
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                {t.dlEventName}
              </label>
              <input
                type="text"
                required
                value={dlEventName}
                onChange={(e) => setDlEventName(e.target.value)}
                placeholder="e.g. YouthVibe Coding Hackathon"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                {t.dlDate}
              </label>
              <input
                type="date"
                required
                value={dlDate}
                onChange={(e) => setDlDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                {t.dlReason}
              </label>
              <textarea
                rows={2}
                required
                value={dlReason}
                onChange={(e) => setDlReason(e.target.value)}
                placeholder="Official representation / DSW verified participation..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                {t.dlCourses}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {enrolledCourses.map((c) => {
                  const selected = dlSelectedCourses.includes(c.code);
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => toggleDlCourse(c.code)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 transition-all ${
                        selected
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {selected && <Check size={11} />}
                      <span>{c.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shadow-md flex items-center justify-center gap-2"
            >
              <Send size={14} />
              <span>{t.dlSubmit}</span>
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.dlMyRequests} ({dutyLeaves.length})
            </h3>
            {dutyLeaves.map((dl) => (
              <div
                key={dl.id}
                className="rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {dl.eventName}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      dl.status === 'approved'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : dl.status === 'rejected'
                          ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                          : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                    }`}>
                      {dl.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {dl.reason}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {dl.courseCodes.map((code) => (
                      <span key={code} className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400">
                        {code}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-left sm:text-right text-xs text-slate-400 shrink-0">
                  <div className="font-bold text-slate-700 dark:text-slate-300">{dl.date}</div>
                  <div className="text-[11px]">Applied: {dl.appliedDate}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notice Detail Modal */}
      {selectedNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-850 w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-700 relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setSelectedNotice(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600"
            >
              ✕
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400">
                {noticeCategoryLabels[selectedNotice.category] || selectedNotice.category}
              </span>
              <span className="text-xs text-slate-400">
                {selectedNotice.date}
              </span>
            </div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight mb-2">
              {selectedNotice.title}
            </h2>

            <p className="text-xs font-medium text-orange-600 dark:text-orange-400 mb-4">
              {t.publishedBy} {selectedNotice.publishedBy}
            </p>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-6 whitespace-pre-line">
              {selectedNotice.content}
            </div>

            <div className="flex justify-end gap-3">
              <button 
                onClick={() => triggerCircularDownload(selectedNotice)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-orange-600 text-white hover:bg-orange-500 flex items-center gap-1.5 shadow"
              >
                <Download size={14} />
                <span>{t.downloadAttachment}</span>
              </button>
              <button 
                onClick={() => setSelectedNotice(null)}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Grade Card Modal */}
      {showGradeCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-850 w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-700 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowGradeCard(false)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center">✕</button>
            <div className="flex items-center gap-3 mb-4">
              <Award className="text-orange-500" size={24} />
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{t.gradeCardTitle}</h2>
                <p className="text-xs text-slate-500">{displayName} · {t.registrationNo}: {displayRegNo} · {t.section} {currentStudent.section}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4 text-center">
              <div className="p-3 rounded-2xl bg-orange-50 dark:bg-orange-950/30 border border-orange-500/20">
                <div className="text-[10px] uppercase font-bold text-slate-500">{t.cgpa}</div>
                <div className="text-xl font-black text-orange-600">{currentStudent.cgpa}</div>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/20">
                <div className="text-[10px] uppercase font-bold text-slate-500">{t.tgpa}</div>
                <div className="text-xl font-black text-emerald-600">{currentStudent.tgpa}</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800">
                <div className="text-[10px] uppercase font-bold text-slate-500">{t.totalCredits}</div>
                <div className="text-xl font-black text-slate-800 dark:text-white">
                  {enrolledCourses.reduce((sum, c) => sum + c.credits, 0)}
                </div>
              </div>
            </div>
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-2xl mb-5">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500">
                  <tr>
                    <th className="p-3">Course</th>
                    <th className="p-3">Title</th>
                    <th className="p-3">Credits</th>
                    <th className="p-3">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {enrolledCourses.map((c, idx) => (
                    <tr key={c.code}>
                      <td className="p-3 font-mono font-bold text-orange-600">{c.code}</td>
                      <td className="p-3 font-medium text-slate-800 dark:text-slate-200">{c.name}</td>
                      <td className="p-3">{c.credits}</td>
                      <td className="p-3 font-bold text-emerald-600">{idx % 2 === 0 ? 'O' : 'A+'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold flex items-center gap-1.5">
                <Printer size={14} /> <span>{t.printDocument}</span>
              </button>
              <button onClick={() => setShowGradeCard(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">{t.close}</button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Fee Receipt Modal */}
      {showFeeReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-850 w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-700 relative">
            <button onClick={() => setShowFeeReceipt(false)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center">✕</button>
            <div className="flex items-center gap-3 mb-4">
              <Receipt className="text-orange-500" size={24} />
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{t.feeReceiptTitle}</h2>
                <p className="text-xs text-slate-500">Receipt #LPU-2026-89241 · Batch {currentStudent.batch}</p>
              </div>
            </div>
            <div className="space-y-2.5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs mb-5">
              <div className="flex justify-between"><span className="text-slate-400">Student Name:</span><span className="font-bold">{displayName}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t.registrationNo}:</span><span className="font-mono font-bold">{displayRegNo}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Tuition Fee (Sem 6):</span><span className="font-bold">₹ 1,20,000</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Hostel ({currentStudent.hostel.split(',')[0]}):</span><span className="font-bold">₹ 54,000</span></div>
              <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-2">
                <span className="font-bold">{t.paidAmount}:</span>
                <span className="font-black text-orange-600">₹ 1,74,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t.paymentStatus}:</span>
                <span className="font-bold text-emerald-600">{t.verifiedPaid}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold flex items-center gap-1.5">
                <Printer size={14} /> <span>{t.printDocument}</span>
              </button>
              <button onClick={() => setShowFeeReceipt(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">{t.close}</button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Hall Ticket / Admit Card Modal */}
      {showHallTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-850 w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-700 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowHallTicket(false)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center">✕</button>
            <div className="flex items-center gap-4 mb-5 pb-4 border-b border-slate-200 dark:border-slate-700">
              <img src={displayAvatar} alt={displayName} className="w-16 h-16 rounded-2xl object-cover ring-2 ring-orange-500" />
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-600">Lovely Professional University · COE</span>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{t.viewHallTicket}</h2>
                <p className="text-xs text-slate-500">{displayName} · Reg: {displayRegNo} · Roll: {currentStudent.rollNo} · Sec: {currentStudent.section}</p>
              </div>
            </div>
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-2xl mb-5">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500">
                  <tr>
                    <th className="p-3">{t.examCourse}</th>
                    <th className="p-3">{t.examDate}</th>
                    <th className="p-3">{t.examHall}</th>
                    <th className="p-3">{t.seatNumber}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {examSeatingPlan.map((seat) => (
                    <tr key={seat.id}>
                      <td className="p-3 font-bold"><span className="text-orange-600 font-mono">{seat.courseCode}</span> · {seat.courseName}</td>
                      <td className="p-3">{seat.examDate} ({seat.examTime})</td>
                      <td className="p-3 font-mono font-bold">{seat.roomCode}</td>
                      <td className="p-3 font-semibold text-emerald-600">{seat.seatNumber}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold flex items-center gap-1.5">
                <Printer size={14} /> <span>{t.printDocument}</span>
              </button>
              <button onClick={() => setShowHallTicket(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">{t.close}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
