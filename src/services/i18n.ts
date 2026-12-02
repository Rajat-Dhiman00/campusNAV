export type Language = 'en' | 'hi' | 'pa';

export interface TranslationDictionary {
  // Navigation & Shell
  brandName: string;
  brandSub: string;
  universityModules: string;
  dashboard: string;
  outdoorMap: string;
  indoorNav: string;
  socialFeed: string;
  messenger: string;
  facultyDirectory: string;
  search: string;
  adminPanel: string;
  campusName: string;
  campusTagline: string;
  searchPlaceholder: string;
  notifications: string;
  lightMode: string;
  darkMode: string;
  languageSelect: string;
  viewAllCirculars: string;
  newCountSuffix: string;

  // BottomNav short labels
  navHome: string;
  navMap: string;
  navIndoor: string;
  navFeed: string;
  navChat: string;
  navFaculty: string;

  // Auth / Login
  signIn: string;
  signOut: string;
  umsLoginTitle: string;
  umsLoginSub: string;
  regNoLabel: string;
  passwordLabel: string;
  roleLabel: string;
  roleStudent: string;
  roleFaculty: string;
  roleAdmin: string;
  demoQuickFill: string;
  demoStudentBtn: string;
  demoFacultyBtn: string;
  demoAdminBtn: string;
  loginSubmit: string;
  invalidCredentials: string;
  loggedInAs: string;

  // Student Profile & Attendance Glance
  studentName: string;
  registrationNo: string;
  program: string;
  section: string;
  rollNo: string;
  semester: string;
  cgpa: string;
  tgpa: string;
  mentor: string;
  academicYear: string;
  overallAttendance: string;
  attendanceStatus: string;
  healthyAttendance: string;
  downloadGradeCard: string;
  feeReceipt: string;
  hallTicket: string;

  // UMS Sub-tabs
  umsTabOverview: string;
  umsTabExams: string;
  umsTabRms: string;
  umsTabDutyLeave: string;

  // Timetable
  timetable: string;
  timetableSub: string;
  todayClasses: string;
  room: string;
  navigateRoom: string;
  faculty: string;
  lecture: string;
  practical: string;
  tutorial: string;
  nowOngoing: string;
  upNext: string;
  noClasses: string;
  mon: string;
  tue: string;
  wed: string;
  thu: string;
  fri: string;
  sat: string;

  // Attendance
  attendanceOverview: string;
  attendanceSub: string;
  attendanceWarningTitle: string;
  attendanceWarningMsg: string;
  actionRequired: string;
  attendanceSafe: string;
  attendanceWarning: string;
  classesAttended: string;
  classesNeeded: string;
  criteria75: string;
  minCriteriaLabel: string;
  creditsLabel: string;
  recoverySimulator: string;
  attendNext: string;
  missNext: string;
  projected: string;
  shortfallNeedPrefix: string;
  shortfallNeedSuffix: string;

  // Announcements
  noticesTitle: string;
  noticesSub: string;
  filterAll: string;
  filterAcademic: string;
  filterExams: string;
  filterPlacements: string;
  filterFests: string;
  filterGeneral: string;
  viewDetails: string;
  downloadAttachment: string;
  publishedBy: string;
  latest: string;

  // Exam Seating & Hall Ticket
  examSeatingTitle: string;
  examSeatingSub: string;
  examCourse: string;
  examDate: string;
  examTime: string;
  examHall: string;
  seatNumber: string;
  reportingTime: string;
  navigateToExamHall: string;
  viewHallTicket: string;
  printDocument: string;

  // RMS (Relationship Management System)
  rmsTitle: string;
  rmsSub: string;
  rmsCategory: string;
  rmsSubject: string;
  rmsDescription: string;
  rmsSubmit: string;
  rmsTicketId: string;
  rmsStatus: string;
  rmsMyTickets: string;
  rmsNoTickets: string;

  // Duty Leave (DL)
  dlTitle: string;
  dlSub: string;
  dlEventName: string;
  dlReason: string;
  dlDate: string;
  dlCourses: string;
  dlSubmit: string;
  dlMyRequests: string;

  // Grade Card & Fee Receipt Modals
  gradeCardTitle: string;
  feeReceiptTitle: string;
  totalCredits: string;
  paidAmount: string;
  paymentStatus: string;
  verifiedPaid: string;

  // Faculty Directory
  facultyBadge: string;
  facultyTitle: string;
  facultySub: string;
  searchFaculty: string;
  clear: string;
  allSchools: string;
  schoolCse: string;
  schoolBusiness: string;
  schoolLaw: string;
  schoolEee: string;
  schoolPharmacy: string;
  schoolBiotech: string;
  cabin: string;
  officeLabel: string;
  officeHours: string;
  email: string;
  phone: string;
  navigateToCabin: string;
  shareCabin: string;
  viewProfile: string;
  researchInterests: string;
  noFacultyFound: string;
  noFacultySub: string;
  close: string;

  // Universal Campus Search
  searchBadge: string;
  searchHeroTitle: string;
  searchHeroSub: string;
  searchInputPlaceholder: string;
  allResults: string;
  roomsAndLabs: string;
  facultyCabins: string;
  landmarks: string;
  floorLabel: string;
  navigateIndoorsTooltip: string;
  viewOutdoorMapTooltip: string;
  noSearchResults: string;

  // Social Feed & Messenger & Navigation Modules (shared UI strings)
  socialHeaderTitle: string;
  socialCreatePost: string;
  socialStories: string;
  socialTrending: string;
  messengerTitle: string;
  messengerSearch: string;
  messengerNewChat: string;
  messengerTypeMessage: string;
  messengerSharePin: string;
  indoorNavTitle: string;
  outdoorMapTitle: string;
  stepFreeRoute: string;
  walkHere: string;
}

export const translations: Record<Language, TranslationDictionary> = {
  en: {
    brandName: "LPU CONNECT",
    brandSub: "Unified Campus Shell",
    universityModules: "University Modules",
    dashboard: "UMS Academic Hub",
    outdoorMap: "Outdoor Map",
    indoorNav: "Indoor Navigation",
    socialFeed: "Social Feed",
    messenger: "Messenger",
    facultyDirectory: "Faculty Directory",
    search: "Quick Search",
    adminPanel: "Indoor Admin",
    campusName: "Lovely Professional University",
    campusTagline: "Jalandhar - Delhi G.T. Road, Phagwara, Punjab",
    searchPlaceholder: "Search rooms (e.g. 38-405), faculty, blocks...",
    notifications: "Campus e-Notices",
    lightMode: "Light Mode",
    darkMode: "Dark Mode",
    languageSelect: "Language",
    viewAllCirculars: "View all circulars in UMS Dashboard →",
    newCountSuffix: "New",

    navHome: "Home",
    navMap: "Map",
    navIndoor: "Indoor",
    navFeed: "Feed",
    navChat: "Chat",
    navFaculty: "Faculty",

    signIn: "UMS Sign In",
    signOut: "Sign Out",
    umsLoginTitle: "LPU UMS Portal Login",
    umsLoginSub: "Sign in with your Registration No. or switch demo roles",
    regNoLabel: "Registration / UID No.",
    passwordLabel: "UMS Password",
    roleLabel: "Account Role",
    roleStudent: "Student",
    roleFaculty: "Faculty",
    roleAdmin: "Admin",
    demoQuickFill: "1-Click Demo Quick-Fill",
    demoStudentBtn: "Demo Student (12204892)",
    demoFacultyBtn: "Demo Faculty (Dr. Anand)",
    demoAdminBtn: "Demo Campus Admin",
    loginSubmit: "Sign In to Campus Connect",
    invalidCredentials: "Please enter both Registration No. and Password.",
    loggedInAs: "Signed in as",

    studentName: "Alex Devgan",
    registrationNo: "Registration No.",
    program: "B.Tech Computer Science & Engineering",
    section: "Section",
    rollNo: "Roll",
    semester: "Semester 6",
    cgpa: "CGPA",
    tgpa: "TGPA",
    mentor: "Mentor",
    academicYear: "2025-2026",
    overallAttendance: "Overall Attendance",
    attendanceStatus: "Attendance Status",
    healthyAttendance: "Healthy Standing",
    downloadGradeCard: "Grade Card",
    feeReceipt: "Fee Receipt",
    hallTicket: "Hall Ticket",

    umsTabOverview: "Overview & Timetable",
    umsTabExams: "Exam Seating & Admit Card",
    umsTabRms: "RMS Helpdesk",
    umsTabDutyLeave: "Duty Leave (DL)",

    timetable: "Student Timetable",
    timetableSub: "Interactive schedule with 1-click indoor navigation to lecture halls",
    todayClasses: "Today's Schedule",
    room: "Room",
    navigateRoom: "Navigate to Room",
    faculty: "Faculty",
    lecture: "LECTURE",
    practical: "LAB",
    tutorial: "TUTORIAL",
    nowOngoing: "Live Now",
    upNext: "Up Next",
    noClasses: "No lectures scheduled for this day",
    mon: "Mon",
    tue: "Tue",
    wed: "Wed",
    thu: "Thu",
    fri: "Fri",
    sat: "Sat",

    attendanceOverview: "Course-wise Attendance",
    attendanceSub: "Live biometric records across Block 38, Block 34, and Block 32 lecture halls",
    attendanceWarningTitle: "Attendance Warning (<75% Threshold)",
    attendanceWarningMsg: "Alert: One or more enrolled courses are below the mandatory 75% attendance threshold. Maintain at least 75% to remain eligible for End-Term Theory Examinations.",
    actionRequired: "Action Required",
    attendanceSafe: "Safe (>75%)",
    attendanceWarning: "Shortfall Alert",
    classesAttended: "classes",
    classesNeeded: "consecutive attended lectures needed to cross 75%",
    criteria75: "75% Mandatory",
    minCriteriaLabel: "Min. Criteria: 75%",
    creditsLabel: "Credits",
    recoverySimulator: "Recovery Simulator",
    attendNext: "Attend Next",
    missNext: "Miss Next",
    projected: "Projected",
    shortfallNeedPrefix: "Attendance Shortfall: Need",
    shortfallNeedSuffix: "classes",

    noticesTitle: "Campus e-Notices & Circulars",
    noticesSub: "Official verified updates from LPU Registrar & Deans",
    filterAll: "All",
    filterAcademic: "Academic",
    filterExams: "Examination",
    filterPlacements: "Placement",
    filterFests: "Events",
    filterGeneral: "General",
    viewDetails: "Read Circular",
    downloadAttachment: "Download PDF",
    publishedBy: "Published by:",
    latest: "LATEST",

    examSeatingTitle: "End-Term Exam Seating Plan & Hall Finder",
    examSeatingSub: "Verified exam room & seat allocations with 1-click indoor navigation",
    examCourse: "Course",
    examDate: "Date",
    examTime: "Slot & Reporting",
    examHall: "Exam Block & Room",
    seatNumber: "Seat No.",
    reportingTime: "Report",
    navigateToExamHall: "Navigate to Exam Hall",
    viewHallTicket: "Admit Card / Hall Ticket",
    printDocument: "Print / Save PDF",

    rmsTitle: "RMS (Relationship Management System)",
    rmsSub: "Log academic, hostel, examination, or IT queries and track ticket resolution",
    rmsCategory: "Query Category",
    rmsSubject: "Subject",
    rmsDescription: "Query Details",
    rmsSubmit: "Submit RMS Ticket",
    rmsTicketId: "Ticket ID",
    rmsStatus: "Status",
    rmsMyTickets: "My Submitted Tickets",
    rmsNoTickets: "No RMS tickets logged yet.",

    dlTitle: "Duty Leave (DL) Portal",
    dlSub: "Apply for official event/hackathon Duty Leave and monitor approval status",
    dlEventName: "Event / Competition Name",
    dlReason: "Official Reason",
    dlDate: "Leave Date",
    dlCourses: "Affected Course Codes",
    dlSubmit: "Submit Duty Leave",
    dlMyRequests: "Duty Leave History",

    gradeCardTitle: "Official Provisional Grade Card (UMS)",
    feeReceiptTitle: "Official Tuition & Hostel Fee Receipt",
    totalCredits: "Total Credits",
    paidAmount: "Amount Paid",
    paymentStatus: "Payment Status",
    verifiedPaid: "Verified & Paid",

    facultyBadge: "Academic Directory",
    facultyTitle: "Faculty & Staff Directory",
    facultySub: "Browse LPU educators, locate cabins, and initiate indoor directions",
    searchFaculty: "Search faculty by name, department, or cabin (e.g. 38-402)...",
    clear: "Clear",
    allSchools: "All Schools",
    schoolCse: "Computer Science (Block 38)",
    schoolBusiness: "Mittal School of Business (Block 32)",
    schoolLaw: "School of Law (Block 55)",
    schoolEee: "Electronics & Electrical (Block 28)",
    schoolPharmacy: "Pharmaceutical Sciences (Block 14)",
    schoolBiotech: "Bioengineering & Biotech (Block 14)",
    cabin: "Cabin Room",
    officeLabel: "Office:",
    officeHours: "Office Hours",
    email: "Email",
    phone: "Intercom",
    navigateToCabin: "Navigate to Cabin",
    shareCabin: "Share Cabin Pin",
    viewProfile: "View Full Profile",
    researchInterests: "Research & Specialization",
    noFacultyFound: "No faculty members found",
    noFacultySub: "Try searching with a different keyword, block, or school",
    close: "Close",

    searchBadge: "Campus Finder",
    searchHeroTitle: "Universal Campus Directory Search",
    searchHeroSub: "Locate rooms (e.g. 38-405), faculty cabins, laboratories, hostels, and landmark blocks.",
    searchInputPlaceholder: "Search rooms (38-405, 34-201), faculty, library, food courts...",
    allResults: "All Results",
    roomsAndLabs: "Rooms & Labs",
    facultyCabins: "Faculty Cabins",
    landmarks: "Landmarks",
    floorLabel: "Floor",
    navigateIndoorsTooltip: "Navigate indoors to this room",
    viewOutdoorMapTooltip: "View on outdoor map",
    noSearchResults: "No matching campus rooms, faculty, or landmarks found.",

    socialHeaderTitle: "LPU Campus Social Feed",
    socialCreatePost: "Create Post",
    socialStories: "Campus Stories",
    socialTrending: "Trending at LPU",
    messengerTitle: "Campus Messenger",
    messengerSearch: "Search chats or messages...",
    messengerNewChat: "New Direct Chat",
    messengerTypeMessage: "Type a message...",
    messengerSharePin: "Share Location Pin",
    indoorNavTitle: "Indoor Navigation Engine",
    outdoorMapTitle: "LPU Interactive Campus Map",
    stepFreeRoute: "Wheelchair / Step-Free Route",
    walkHere: "Walk Here"
  },

  hi: {
    brandName: "एलपीयू कनेक्ट",
    brandSub: "एकीकृत परिसर शेल",
    universityModules: "विश्वविद्यालय मॉड्यूल",
    dashboard: "यूएमएस अकादमिक हब",
    outdoorMap: "परिसर मानचित्र",
    indoorNav: "इनडोर नेविगेशन",
    socialFeed: "सोशल फीड",
    messenger: "मैसेंजर",
    facultyDirectory: "संकाय निर्देशिका",
    search: "त्वरित खोज",
    adminPanel: "इनडोर एडमिन",
    campusName: "लवली प्रोफेशनल यूनिवर्सिटी",
    campusTagline: "जालंधर - दिल्ली जी.टी. रोड, फगवाड़ा, पंजाब",
    searchPlaceholder: "कमरा (उदा. 38-405), संकाय या ब्लॉक खोजें...",
    notifications: "परिसर ई-नोटिस",
    lightMode: "लाइट मोड",
    darkMode: "डार्क मोड",
    languageSelect: "भाषा",
    viewAllCirculars: "यूएमएस डैशबोर्ड में सभी परिपत्र देखें →",
    newCountSuffix: "नए",

    navHome: "होम",
    navMap: "मैप",
    navIndoor: "इनडोर",
    navFeed: "फीड",
    navChat: "चैट",
    navFaculty: "संकाय",

    signIn: "यूएमएस लॉगिन",
    signOut: "लॉगआउट",
    umsLoginTitle: "एलपीयू यूएमएस पोर्टल लॉगिन",
    umsLoginSub: "अपने पंजीकरण नंबर से लॉगिन करें या डेमो भूमिका बदलें",
    regNoLabel: "पंजीकरण / यूआईडी संख्या",
    passwordLabel: "यूएमएस पासवर्ड",
    roleLabel: "खाता भूमिका",
    roleStudent: "विद्यार्थी",
    roleFaculty: "संकाय",
    roleAdmin: "प्रशासक",
    demoQuickFill: "1-क्लिक डेमो लॉगिन",
    demoStudentBtn: "डेमो छात्र (12204892)",
    demoFacultyBtn: "डेमो संकाय (डॉ. आनंद)",
    demoAdminBtn: "डेमो कैंपस एडमिन",
    loginSubmit: "कैंपस कनेक्ट में साइन इन करें",
    invalidCredentials: "कृपया पंजीकरण संख्या और पासवर्ड दोनों दर्ज करें।",
    loggedInAs: "लॉगिन किया गया:",

    studentName: "एलेक्स देवगन",
    registrationNo: "पंजीकरण संख्या",
    program: "बी.टेक कंप्यूटर साइंस एंड इंजीनियरिंग",
    section: "अनुभाग",
    rollNo: "रोल नं.",
    semester: "सत्र 6",
    cgpa: "सीजीपीए",
    tgpa: "टीजीपीए",
    mentor: "मेंटर",
    academicYear: "2025-2026",
    overallAttendance: "कुल उपस्थिति",
    attendanceStatus: "उपस्थिति स्थिति",
    healthyAttendance: "संतोषजनक स्थिति",
    downloadGradeCard: "ग्रेड कार्ड",
    feeReceipt: "शुल्क रसीद",
    hallTicket: "प्रवेश पत्र",

    umsTabOverview: "ओवरव्यू व समय-सारिणी",
    umsTabExams: "परीक्षा सीटिंग व प्रवेश पत्र",
    umsTabRms: "आरएमएस हेल्पडेस्क",
    umsTabDutyLeave: "ड्यूटी लीव (DL)",

    timetable: "विद्यार्थी समय-सारिणी",
    timetableSub: "कक्षाओं के लिए 1-क्लिक इनडोर नेविगेशन के साथ इंटरएक्टिव शेड्यूल",
    todayClasses: "आज की कक्षाएं",
    room: "कमरा",
    navigateRoom: "कमरे का रास्ता देखें",
    faculty: "संकाय",
    lecture: "व्याख्यान",
    practical: "प्रैक्टिकल",
    tutorial: "ट्यूटोरियल",
    nowOngoing: "वर्तमान कक्षा",
    upNext: "आगामी",
    noClasses: "इस दिन कोई कक्षा निर्धारित नहीं है",
    mon: "सोम",
    tue: "मंगल",
    wed: "बुध",
    thu: "गुरु",
    fri: "शुक्र",
    sat: "शनि",

    attendanceOverview: "विषयवार उपस्थिति",
    attendanceSub: "ब्लॉक 38, ब्लॉक 34 और ब्लॉक 32 के लाइव बायोमेट्रिक रिकॉर्ड",
    attendanceWarningTitle: "उपस्थिति चेतावनी (<75% सीमा)",
    attendanceWarningMsg: "चेतावनी: एक या अधिक विषयों में आपकी उपस्थिति अनिवार्य 75% सीमा से कम है। सत्रांत परीक्षाओं के लिए न्यूनतम 75% उपस्थिति बनाए रखें।",
    actionRequired: "कार्रवाई आवश्यक",
    attendanceSafe: "सुरक्षित (>75%)",
    attendanceWarning: "उपस्थिति कमी",
    classesAttended: "कक्षाएं",
    classesNeeded: "75% पार करने के लिए लगातार कक्षाएं आवश्यक हैं",
    criteria75: "75% अनिवार्य",
    minCriteriaLabel: "न्यूनतम मानदंड: 75%",
    creditsLabel: "क्रेडिट",
    recoverySimulator: "रिकवरी सिम्युलेटर",
    attendNext: "अगली उपस्थिति",
    missNext: "अनुपस्थिति",
    projected: "अनुमानित",
    shortfallNeedPrefix: "उपस्थिति कमी: आवश्यक",
    shortfallNeedSuffix: "कक्षाएं",

    noticesTitle: "परिसर ई-नोटिस और परिपत्र",
    noticesSub: "एलपीयू रजिस्ट्रार और डीन द्वारा आधिकारिक सत्यापित सूचनाएं",
    filterAll: "सभी",
    filterAcademic: "अकादमिक",
    filterExams: "परीक्षा",
    filterPlacements: "प्लेसमेंट",
    filterFests: "कार्यक्रम",
    filterGeneral: "सामान्य",
    viewDetails: "परिपत्र पढ़ें",
    downloadAttachment: "पीडीएफ डाउनलोड",
    publishedBy: "प्रकाशित द्वारा:",
    latest: "नवीनतम",

    examSeatingTitle: "सत्रांत परीक्षा सीटिंग प्लान और हॉल खोजक",
    examSeatingSub: "1-क्लिक इनडोर नेविगेशन के साथ सत्यापित परीक्षा कक्ष और सीट विवरण",
    examCourse: "विषय",
    examDate: "तिथि",
    examTime: "समय व रिपोर्टिंग",
    examHall: "परीक्षा ब्लॉक व कमरा",
    seatNumber: "सीट संख्या",
    reportingTime: "रिपोर्ट",
    navigateToExamHall: "परीक्षा हॉल का रास्ता देखें",
    viewHallTicket: "प्रवेश पत्र / हॉल टिकट",
    printDocument: "प्रिंट / पीडीएफ सहेजें",

    rmsTitle: "आरएमएस (रिलेशनशिप मैनेजमेंट सिस्टम)",
    rmsSub: "अकादमिक, छात्रावास, परीक्षा या आईटी प्रश्न दर्ज करें और स्थिति ट्रैक करें",
    rmsCategory: "प्रश्न श्रेणी",
    rmsSubject: "विषय",
    rmsDescription: "विवरण",
    rmsSubmit: "आरएमएस टिकट जमा करें",
    rmsTicketId: "टिकट आईडी",
    rmsStatus: "स्थिति",
    rmsMyTickets: "मेरे दर्ज टिकट",
    rmsNoTickets: "अभी तक कोई आरएमएस टिकट दर्ज नहीं किया गया है।",

    dlTitle: "ड्यूटी लीव (DL) पोर्टल",
    dlSub: "आधिकारिक कार्यक्रम/हैकथॉन ड्यूटी लीव के लिए आवेदन करें और स्वीकृति स्थिति देखें",
    dlEventName: "कार्यक्रम / प्रतियोगिता का नाम",
    dlReason: "आधिकारिक कारण",
    dlDate: "अवकाश तिथि",
    dlCourses: "प्रभावित विषय कोड",
    dlSubmit: "ड्यूटी लीव आवेदन करें",
    dlMyRequests: "ड्यूटी लीव इतिहास",

    gradeCardTitle: "आधिकारिक अनंतिम ग्रेड कार्ड (UMS)",
    feeReceiptTitle: "आधिकारिक शिक्षण एवं छात्रावास शुल्क रसीद",
    totalCredits: "कुल क्रेडिट",
    paidAmount: "भुगतान राशि",
    paymentStatus: "भुगतान स्थिति",
    verifiedPaid: "सत्यापित एवं भुगतान",

    facultyBadge: "संकाय निर्देशिका",
    facultyTitle: "संकाय एवं स्टाफ निर्देशिका",
    facultySub: "एलपीयू शिक्षकों को खोजें, केबिन लोकेट करें और इनडोर दिशा-निर्देश पाएं",
    searchFaculty: "नाम, विभाग या केबिन (उदा. 38-402) से खोजें...",
    clear: "साफ़ करें",
    allSchools: "सभी स्कूल",
    schoolCse: "कंप्यूटर साइंस (ब्लॉक 38)",
    schoolBusiness: "मित्तल स्कूल ऑफ बिजनेस (ब्लॉक 32)",
    schoolLaw: "स्कूल ऑफ लॉ (ब्लॉक 55)",
    schoolEee: "इलेक्ट्रॉनिक्स एवं इलेक्ट्रिकल (ब्लॉक 28)",
    schoolPharmacy: "फार्मास्युटिकल साइंसेज (ब्लॉक 14)",
    schoolBiotech: "बायोइंजीनियरिंग व बायोटेक (ब्लॉक 14)",
    cabin: "केबिन संख्या",
    officeLabel: "कार्यालय:",
    officeHours: "कार्यालय समय",
    email: "ईमेल",
    phone: "इंटरकॉम",
    navigateToCabin: "केबिन तक रास्ता देखें",
    shareCabin: "केबिन पिन साझा करें",
    viewProfile: "पूर्ण प्रोफाइल देखें",
    researchInterests: "अनुसंधान एवं विशेषज्ञता",
    noFacultyFound: "कोई संकाय सदस्य नहीं मिला",
    noFacultySub: "किसी अन्य शब्द, ब्लॉक या स्कूल से खोजने का प्रयास करें",
    close: "बंद करें",

    searchBadge: "परिसर खोजक",
    searchHeroTitle: "यूनिवर्सल कैंपस डायरेक्टरी खोज",
    searchHeroSub: "कमरे (उदा. 38-405), संकाय केबिन, प्रयोगशालाएं, छात्रावास और मुख्य ब्लॉक खोजें।",
    searchInputPlaceholder: "कमरे (38-405, 34-201), संकाय, पुस्तकालय, फूड कोर्ट खोजें...",
    allResults: "सभी परिणाम",
    roomsAndLabs: "कमरे और लैब",
    facultyCabins: "संकाय केबिन",
    landmarks: "प्रमुख स्थान",
    floorLabel: "मंजिल",
    navigateIndoorsTooltip: "इस कमरे के लिए इनडोर नेविगेशन खोलें",
    viewOutdoorMapTooltip: "परिसर मानचित्र पर देखें",
    noSearchResults: "कोई मेल खाता कमरा, संकाय या स्थान नहीं मिला।",

    socialHeaderTitle: "एलपीयू कैंपस सोशल फीड",
    socialCreatePost: "पोस्ट बनाएं",
    socialStories: "कैंपस स्टोरीज़",
    socialTrending: "एलपीयू में ट्रेंडिंग",
    messengerTitle: "कैंपस मैसेंजर",
    messengerSearch: "चैट या संदेश खोजें...",
    messengerNewChat: "नई सीधी चैट",
    messengerTypeMessage: "संदेश लिखें...",
    messengerSharePin: "स्थान पिन साझा करें",
    indoorNavTitle: "इनडोर नेविगेशन इंजन",
    outdoorMapTitle: "एलपीयू इंटरएक्टिव कैंपस मैप",
    stepFreeRoute: "व्हीलचेयर / सीढ़ी-रहित मार्ग",
    walkHere: "यहाँ पैदल चलें"
  },

  pa: {
    brandName: "ਐਲਪੀਯੂ ਕਨੈਕਟ",
    brandSub: "ਏਕੀਕ੍ਰਿਤ ਕੈਂਪਸ ਸ਼ੈੱਲ",
    universityModules: "ਯੂਨੀਵਰਸਿਟੀ ਮਾਡਿਊਲ",
    dashboard: "ਯੂਐਮਐਸ ਅਕਾਦਮਿਕ ਹੱਬ",
    outdoorMap: "ਕੈਂਪਸ ਨਕਸ਼ਾ",
    indoorNav: "ਇਨਡੋਰ ਨੇਵੀਗੇਸ਼ਨ",
    socialFeed: "ਸੋਸ਼ਲ ਫੀਡ",
    messenger: "ਮੈਸੇਂਜਰ",
    facultyDirectory: "ਫੈਕਲਟੀ ਡਾਇਰੈਕਟਰੀ",
    search: "ਤੁਰੰਤ ਖੋਜ",
    adminPanel: "ਇਨਡੋਰ ਐਡਮਿਨ",
    campusName: "ਲਵਲੀ ਪ੍ਰੋਫੈਸ਼ਨਲ ਯੂਨੀਵਰਸਿਟੀ",
    campusTagline: "ਜਲੰਧਰ - ਦਿੱਲੀ ਜੀ.ਟੀ. ਰੋਡ, ਫਗਵਾੜਾ, ਪੰਜਾਬ",
    searchPlaceholder: "ਕਮਰਾ ਨੰਬਰ (ਜਿਵੇਂ 38-405), ਫੈਕਲਟੀ ਜਾਂ ਬਲਾਕ ਖੋਜੋ...",
    notifications: "ਕੈਂਪਸ ਈ-ਨੋਟਿਸ",
    lightMode: "ਲਾਈਟ ਮੋਡ",
    darkMode: "ਡਾਰਕ ਮੋਡ",
    languageSelect: "ਭਾਸ਼ਾ",
    viewAllCirculars: "ਯੂਐਮਐਸ ਡੈਸ਼ਬੋਰਡ ਵਿੱਚ ਸਾਰੇ ਸਰਕੂਲਰ ਵੇਖੋ →",
    newCountSuffix: "ਨਵੇਂ",

    navHome: "ਹੋਮ",
    navMap: "ਨਕਸ਼ਾ",
    navIndoor: "ਇਨਡੋਰ",
    navFeed: "ਫੀਡ",
    navChat: "ਚੈਟ",
    navFaculty: "ਫੈਕਲਟੀ",

    signIn: "ਯੂਐਮਐਸ ਲੌਗਇਨ",
    signOut: "ਲੌਗਆਊਟ",
    umsLoginTitle: "ਐਲਪੀਯੂ ਯੂਐਮਐਸ ਪੋਰਟਲ ਲੌਗਇਨ",
    umsLoginSub: "ਆਪਣੇ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਨਾਲ ਸਾਈਨ ਇਨ ਕਰੋ ਜਾਂ ਡੈਮੋ ਭੂਮਿਕਾ ਬਦਲੋ",
    regNoLabel: "ਰਜਿਸਟ੍ਰੇਸ਼ਨ / ਯੂਆਈਡੀ ਨੰਬਰ",
    passwordLabel: "ਯੂਐਮਐਸ ਪਾਸਵਰਡ",
    roleLabel: "ਖਾਤਾ ਭੂਮਿਕਾ",
    roleStudent: "ਵਿਦਿਆਰਥੀ",
    roleFaculty: "ਫੈਕਲਟੀ",
    roleAdmin: "ਐਡਮਿਨ",
    demoQuickFill: "1-ਕਲਿੱਕ ਡੈਮੋ ਲੌਗਇਨ",
    demoStudentBtn: "ਡੈਮੋ ਵਿਦਿਆਰਥੀ (12204892)",
    demoFacultyBtn: "ਡੈਮੋ ਫੈਕਲਟੀ (ਡਾ. ਆਨੰਦ)",
    demoAdminBtn: "ਡੈਮੋ ਕੈਂਪਸ ਐਡਮਿਨ",
    loginSubmit: "ਕੈਂਪਸ ਕਨੈਕਟ ਵਿੱਚ ਸਾਈਨ ਇਨ ਕਰੋ",
    invalidCredentials: "ਕਿਰਪਾ ਕਰਕੇ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਅਤੇ ਪਾਸਵਰਡ ਦੋਵੇਂ ਦਰਜ ਕਰੋ।",
    loggedInAs: "ਸਾਈਨ ਇਨ:",

    studentName: "ਐਲੈਕਸ ਦੇਵਗਨ",
    registrationNo: "ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ",
    program: "ਬੀ.ਟੈਕ ਕੰਪਿਊਟਰ ਸਾਇੰਸ ਅਤੇ ਇੰਜੀਨੀਅਰਿੰਗ",
    section: "ਸੈਕਸ਼ਨ",
    rollNo: "ਰੋਲ ਨੰ.",
    semester: "ਸਮੈਸਟਰ 6",
    cgpa: "ਸੀਜੀਪੀਏ",
    tgpa: "ਟੀਜੀਪੀਏ",
    mentor: "ਮੈਂਟਰ",
    academicYear: "2025-2026",
    overallAttendance: "ਕੁੱਲ ਹਾਜ਼ਰੀ",
    attendanceStatus: "ਹਾਜ਼ਰੀ ਸਥਿਤੀ",
    healthyAttendance: "ਸੰਤੁਸ਼ਟੀਜਨਕ ਹਾਲਤ",
    downloadGradeCard: "ਗਰੇਡ ਕਾਰਡ",
    feeReceipt: "ਫੀਸ ਰਸੀਦ",
    hallTicket: "ਦਾਖਲਾ ਪੱਤਰ",

    umsTabOverview: "ਓਵਰਵਿਊ ਅਤੇ ਸਮਾਂ-ਸਾਰਣੀ",
    umsTabExams: "ਪ੍ਰੀਖਿਆ ਸੀਟਿੰਗ ਅਤੇ ਦਾਖਲਾ ਪੱਤਰ",
    umsTabRms: "ਆਰਐਮਐਸ ਹੈਲਪਡੈਸਕ",
    umsTabDutyLeave: "ਡਿਊਟੀ ਲੀਵ (DL)",

    timetable: "ਵਿਦਿਆਰਥੀ ਸਮਾਂ-ਸਾਰਣੀ",
    timetableSub: "ਲੈਕਚਰ ਹਾਲਾਂ ਲਈ 1-ਕਲਿੱਕ ਇਨਡੋਰ ਨੇਵੀਗੇਸ਼ਨ ਸਮੇਤ ਇੰਟਰਐਕਟਿਵ ਸਮਾਂ-ਸੂਚੀ",
    todayClasses: "ਅੱਜ ਦੀਆਂ ਕਲਾਸਾਂ",
    room: "ਕਮਰਾ",
    navigateRoom: "ਕਮਰੇ ਦਾ ਰਸਤਾ ਵੇਖੋ",
    faculty: "ਫੈਕਲਟੀ",
    lecture: "ਲੈਕਚਰ",
    practical: "ਲੈਬ",
    tutorial: "ਟਿਊਟੋਰੀਅਲ",
    nowOngoing: "ਚੱਲ ਰਹੀ ਕਲਾਸ",
    upNext: "ਅਗਲੀ ਕਲਾਸ",
    noClasses: "ਇਸ ਦਿਨ ਕੋਈ ਕਲਾਸ ਤਹਿ ਨਹੀਂ ਹੈ",
    mon: "ਸੋਮ",
    tue: "ਮੰਗਲ",
    wed: "ਬੁੱਧ",
    thu: "ਵੀਰ",
    fri: "ਸ਼ੁੱਕਰ",
    sat: "ਸ਼ਨੀ",

    attendanceOverview: "ਵਿਸ਼ੇ ਅਨੁਸਾਰ ਹਾਜ਼ਰੀ",
    attendanceSub: "ਬਲਾਕ 38, ਬਲਾਕ 34 ਅਤੇ ਬਲਾਕ 32 ਦੇ ਲਾਈਵ ਬਾਇਓਮੈਟ੍ਰਿਕ ਰਿਕਾਰਡ",
    attendanceWarningTitle: "ਹਾਜ਼ਰੀ ਚੇਤਾਵਨੀ (<75% ਘੱਟ)",
    attendanceWarningMsg: "ਚੇਤਾਵਨੀ: ਇੱਕ ਜਾਂ ਵੱਧ ਵਿਸ਼ਿਆਂ ਵਿੱਚ ਤੁਹਾਡੀ ਹਾਜ਼ਰੀ ਲਾਜ਼ਮੀ 75% ਤੋਂ ਘੱਟ ਹੈ। ਅੰਤਿਮ ਪ੍ਰੀਖਿਆਵਾਂ ਲਈ ਯੋਗ ਰਹਿਣ ਵਾਸਤੇ ਘੱਟੋ-ਘੱਟ 75% ਹਾਜ਼ਰੀ ਬਣਾਈ ਰੱਖੋ।",
    actionRequired: "ਕਾਰਵਾਈ ਲੋੜੀਂਦੀ",
    attendanceSafe: "ਸੁਰੱਖਿਅਤ (>75%)",
    attendanceWarning: "ਹਾਜ਼ਰੀ ਘਾਟ",
    classesAttended: "ਕਲਾਸਾਂ",
    classesNeeded: "75% ਪਾਰ ਕਰਨ ਲਈ ਲਗਾਤਾਰ ਕਲਾਸਾਂ ਜ਼ਰੂਰੀ ਹਨ",
    criteria75: "75% ਲਾਜ਼ਮੀ",
    minCriteriaLabel: "ਘੱਟੋ-ਘੱਟ ਮਾਪਦੰਡ: 75%",
    creditsLabel: "ਕ੍ਰੈਡਿਟ",
    recoverySimulator: "ਰਿਕਵਰੀ ਸਿਮੂਲੇਟਰ",
    attendNext: "ਅਗਲੀ ਹਾਜ਼ਰੀ",
    missNext: "ਗੈਰ-ਹਾਜ਼ਰੀ",
    projected: "ਅਨੁਮਾਨਿਤ",
    shortfallNeedPrefix: "ਹਾਜ਼ਰੀ ਘਾਟ: ਲੋੜੀਂਦੀਆਂ",
    shortfallNeedSuffix: "ਕਲਾਸਾਂ",

    noticesTitle: "ਕੈਂਪਸ ਈ-ਨੋਟਿਸ ਅਤੇ ਸਰਕੂਲਰ",
    noticesSub: "ਐਲਪੀਯੂ ਰਜਿਸਟਰਾਰ ਅਤੇ ਡੀਨ ਦੁਆਰਾ ਅਧਿਕਾਰਤ ਪੁਸ਼ਟੀ ਕੀਤੀ ਜਾਣਕਾਰੀ",
    filterAll: "ਸਾਰੇ",
    filterAcademic: "ਅਕਾਦਮਿਕ",
    filterExams: "ਪ੍ਰੀਖਿਆ",
    filterPlacements: "ਪਲੇਸਮੈਂਟ",
    filterFests: "ਸਮਾਗਮ",
    filterGeneral: "ਆਮ",
    viewDetails: "ਸਰਕੂਲਰ ਪੜ੍ਹੋ",
    downloadAttachment: "ਪੀਡੀਐਫ ਡਾਊਨਲੋਡ",
    publishedBy: "ਪ੍ਰਕਾਸ਼ਿਤ:",
    latest: "ਤਾਜ਼ਾ",

    examSeatingTitle: "ਅੰਤਿਮ ਪ੍ਰੀਖਿਆ ਸੀਟਿੰਗ ਪਲਾਨ ਅਤੇ ਹਾਲ ਖੋਜਕ",
    examSeatingSub: "1-ਕਲਿੱਕ ਇਨਡੋਰ ਨੇਵੀਗੇਸ਼ਨ ਸਮੇਤ ਪ੍ਰੀਖਿਆ ਕਮਰੇ ਅਤੇ ਸੀਟ ਵੇਰਵੇ",
    examCourse: "ਵਿਸ਼ਾ",
    examDate: "ਮਿਤੀ",
    examTime: "ਸਮਾਂ ਅਤੇ ਰਿਪੋਰਟਿੰਗ",
    examHall: "ਪ੍ਰੀਖਿਆ ਬਲਾਕ ਅਤੇ ਕਮਰਾ",
    seatNumber: "ਸੀਟ ਨੰ.",
    reportingTime: "ਰਿਪੋਰਟ",
    navigateToExamHall: "ਪ੍ਰੀਖਿਆ ਹਾਲ ਦਾ ਰਸਤਾ ਵੇਖੋ",
    viewHallTicket: "ਦਾਖਲਾ ਪੱਤਰ / ਹਾਲ ਟਿਕਟ",
    printDocument: "ਪ੍ਰਿੰਟ / ਪੀਡੀਐਫ ਸੰਭਾਲੋ",

    rmsTitle: "ਆਰਐਮਐਸ (ਰਿਲੇਸ਼ਨਸ਼ਿਪ ਮੈਨੇਜਮੈਂਟ ਸਿਸਟਮ)",
    rmsSub: "ਅਕਾਦਮਿਕ, ਹੋਸਟਲ, ਪ੍ਰੀਖਿਆ ਜਾਂ ਆਈਟੀ ਸਵਾਲ ਦਰਜ ਕਰੋ ਅਤੇ ਸਥਿਤੀ ਵੇਖੋ",
    rmsCategory: "ਸ਼੍ਰੇਣੀ",
    rmsSubject: "ਵਿਸ਼ਾ",
    rmsDescription: "ਵੇਰਵਾ",
    rmsSubmit: "ਆਰਐਮਐਸ ਟਿਕਟ ਜਮ੍ਹਾਂ ਕਰੋ",
    rmsTicketId: "ਟਿਕਟ ਆਈਡੀ",
    rmsStatus: "ਸਥਿਤੀ",
    rmsMyTickets: "ਮੇਰੀਆਂ ਦਰਜ ਟਿਕਟਾਂ",
    rmsNoTickets: "ਅਜੇ ਕੋਈ ਆਰਐਮਐਸ ਟਿਕਟ ਦਰਜ ਨਹੀਂ ਕੀਤੀ ਗਈ।",

    dlTitle: "ਡਿਊਟੀ ਲੀਵ (DL) ਪੋਰਟਲ",
    dlSub: "ਅਧਿਕਾਰਤ ਸਮਾਗਮ/ਹੈਕਾਥੌਨ ਡਿਊਟੀ ਲੀਵ ਲਈ ਅਰਜ਼ੀ ਦਿਓ ਅਤੇ ਮਨਜ਼ੂਰੀ ਵੇਖੋ",
    dlEventName: "ਸਮਾਗਮ / ਮੁਕਾਬਲੇ ਦਾ ਨਾਮ",
    dlReason: "ਅਧਿਕਾਰਤ ਕਾਰਨ",
    dlDate: "ਛੁੱਟੀ ਦੀ ਮਿਤੀ",
    dlCourses: "ਪ੍ਰਭਾਵਿਤ ਵਿਸ਼ੇ",
    dlSubmit: "ਡਿਊਟੀ ਲੀਵ ਜਮ੍ਹਾਂ ਕਰੋ",
    dlMyRequests: "ਡਿਊਟੀ ਲੀਵ ਇਤਿਹਾਸ",

    gradeCardTitle: "ਅਧਿਕਾਰਤ ਆਰਜ਼ੀ ਗਰੇਡ ਕਾਰਡ (UMS)",
    feeReceiptTitle: "ਅਧਿਕਾਰਤ ਟਿਊਸ਼ਨ ਅਤੇ ਹੋਸਟਲ ਫੀਸ ਰਸੀਦ",
    totalCredits: "ਕੁੱਲ ਕ੍ਰੈਡਿਟ",
    paidAmount: "ਭੁਗਤਾਨ ਰਕਮ",
    paymentStatus: "ਭੁਗਤਾਨ ਸਥਿਤੀ",
    verifiedPaid: "ਪੁਸ਼ਟੀ ਅਤੇ ਭੁਗਤਾਨ ਹੋਇਆ",

    facultyBadge: "ਅਕਾਦਮਿਕ ਡਾਇਰੈਕਟਰੀ",
    facultyTitle: "ਫੈਕਲਟੀ ਅਤੇ ਸਟਾਫ ਡਾਇਰੈਕਟਰੀ",
    facultySub: "ਐਲਪੀਯੂ ਅਧਿਆਪਕਾਂ ਨੂੰ ਲੱਭੋ, ਕੈਬਿਨ ਵੇਖੋ ਅਤੇ ਇਨਡੋਰ ਰਸਤਾ ਜਾਣੋ",
    searchFaculty: "ਨਾਮ, ਵਿਭਾਗ ਜਾਂ ਕੈਬਿਨ (ਜਿਵੇਂ 38-402) ਰਾਹੀਂ ਖੋਜੋ...",
    clear: "ਸਾਫ਼ ਕਰੋ",
    allSchools: "ਸਾਰੇ ਸਕੂਲ",
    schoolCse: "ਕੰਪਿਊਟਰ ਸਾਇੰਸ (ਬਲਾਕ 38)",
    schoolBusiness: "ਮਿੱਤਲ ਸਕੂਲ ਆਫ਼ ਬਿਜ਼ਨਸ (ਬਲਾਕ 32)",
    schoolLaw: "ਸਕੂਲ ਆਫ਼ ਲਾਅ (ਬਲਾਕ 55)",
    schoolEee: "ਇਲੈਕਟ੍ਰੋਨਿਕਸ ਅਤੇ ਇਲੈਕਟ੍ਰੀਕਲ (ਬਲਾਕ 28)",
    schoolPharmacy: "ਫਾਰਮਾਸਿਊਟੀਕਲ ਸਾਇੰਸਿਜ਼ (ਬਲਾਕ 14)",
    schoolBiotech: "ਬਾਇਓਇੰਜੀਨੀਅਰਿੰਗ ਅਤੇ ਬਾਇਓਟੈਕ (ਬਲਾਕ 14)",
    cabin: "ਕੈਬਿਨ ਕਮਰਾ",
    officeLabel: "ਦਫ਼ਤਰ:",
    officeHours: "ਦਫ਼ਤਰੀ ਸਮਾਂ",
    email: "ਈਮੇਲ",
    phone: "ਇੰਟਰਕਾਮ",
    navigateToCabin: "ਕੈਬਿਨ ਵੱਲ ਰਸਤਾ ਦੇਖੋ",
    shareCabin: "ਕੈਬਿਨ ਪਿੰਨ ਸਾਂਝੀ ਕਰੋ",
    viewProfile: "ਪੂਰੀ ਪ੍ਰੋਫਾਈਲ ਵੇਖੋ",
    researchInterests: "ਖੋਜ ਅਤੇ ਵਿਸ਼ੇਸ਼ਤਾ",
    noFacultyFound: "ਕੋਈ ਫੈਕਲਟੀ ਮੈਂਬਰ ਨਹੀਂ ਮਿਲਿਆ",
    noFacultySub: "ਕਿਸੇ ਹੋਰ ਸ਼ਬਦ, ਬਲਾਕ ਜਾਂ ਸਕੂਲ ਨਾਲ ਖੋਜਣ ਦੀ ਕੋਸ਼ਿਸ਼ ਕਰੋ",
    close: "ਬੰਦ ਕਰੋ",

    searchBadge: "ਕੈਂਪਸ ਖੋਜਕ",
    searchHeroTitle: "ਯੂਨੀਵਰਸਲ ਕੈਂਪਸ ਡਾਇਰੈਕਟਰੀ ਖੋਜ",
    searchHeroSub: "ਕਮਰੇ (ਜਿਵੇਂ 38-405), ਫੈਕਲਟੀ ਕੈਬਿਨ, ਲੈਬਾਂ, ਹੋਸਟਲ ਅਤੇ ਮੁੱਖ ਬਲਾਕ ਲੱਭੋ।",
    searchInputPlaceholder: "ਕਮਰੇ (38-405, 34-201), ਫੈਕਲਟੀ, ਲਾਇਬ੍ਰੇਰੀ, ਫੂਡ ਕੋਰਟ ਖੋਜੋ...",
    allResults: "ਸਾਰੇ ਨਤੀਜੇ",
    roomsAndLabs: "ਕਮਰੇ ਅਤੇ ਲੈਬਾਂ",
    facultyCabins: "ਫੈਕਲਟੀ ਕੈਬਿਨ",
    landmarks: "ਮੁੱਖ ਸਥਾਨ",
    floorLabel: "ਮੰਜ਼ਿਲ",
    navigateIndoorsTooltip: "ਇਸ ਕਮਰੇ ਲਈ ਇਨਡੋਰ ਨੇਵੀਗੇਸ਼ਨ ਖੋਲ੍ਹੋ",
    viewOutdoorMapTooltip: "ਕੈਂਪਸ ਨਕਸ਼ੇ 'ਤੇ ਵੇਖੋ",
    noSearchResults: "ਕੋਈ ਮਿਲਦਾ-ਜੁਲਦਾ ਕਮਰਾ, ਫੈਕਲਟੀ ਜਾਂ ਸਥਾਨ ਨਹੀਂ ਮਿਲਿਆ।",

    socialHeaderTitle: "ਐਲਪੀਯੂ ਕੈਂਪਸ ਸੋਸ਼ਲ ਫੀਡ",
    socialCreatePost: "ਪੋਸਟ ਬਣਾਓ",
    socialStories: "ਕੈਂਪਸ ਸਟੋਰੀਜ਼",
    socialTrending: "ਐਲਪੀਯੂ ਵਿੱਚ ਟ੍ਰੈਂਡਿੰਗ",
    messengerTitle: "ਕੈਂਪਸ ਮੈਸੇਂਜਰ",
    messengerSearch: "ਚੈਟ ਜਾਂ ਸੁਨੇਹੇ ਖੋਜੋ...",
    messengerNewChat: "ਨਵੀਂ ਸਿੱਧੀ ਚੈਟ",
    messengerTypeMessage: "ਸੁਨੇਹਾ ਲਿਖੋ...",
    messengerSharePin: "ਸਥਾਨ ਪਿੰਨ ਸਾਂਝਾ ਕਰੋ",
    indoorNavTitle: "ਇਨਡੋਰ ਨੇਵੀਗੇਸ਼ਨ ਇੰਜਣ",
    outdoorMapTitle: "ਐਲਪੀਯੂ ਇੰਟਰਐਕਟਿਵ ਕੈਂਪਸ ਨਕਸ਼ਾ",
    stepFreeRoute: "ਵ੍ਹੀਲਚੇਅਰ / ਪੌੜੀਆਂ-ਮੁਕਤ ਰਸਤਾ",
    walkHere: "ਇੱਥੇ ਪੈਦਲ ਚੱਲੋ"
  }
};
