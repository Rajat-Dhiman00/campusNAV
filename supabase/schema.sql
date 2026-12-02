-- ============================================================================
-- LPU CAMPUS CONNECT - PRODUCTION & DEMO SUPABASE SCHEMA
-- Lovely Professional University, Phagwara, Punjab
-- Comprehensive Schema with RLS, Offline Pre-Seeded Fallback, & Analytics
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Clean existing schema if re-running
DROP TABLE IF EXISTS public.rms_tickets CASCADE;
DROP TABLE IF EXISTS public.exam_seating CASCADE;
DROP TABLE IF EXISTS public.duty_leaves CASCADE;
DROP TABLE IF EXISTS public.indoor_edges CASCADE;
DROP TABLE IF EXISTS public.indoor_nodes CASCADE;
DROP TABLE IF EXISTS public.outdoor_landmarks CASCADE;
DROP TABLE IF EXISTS public.chat_messages CASCADE;
DROP TABLE IF EXISTS public.chat_members CASCADE;
DROP TABLE IF EXISTS public.chat_threads CASCADE;
DROP TABLE IF EXISTS public.stories CASCADE;
DROP TABLE IF EXISTS public.post_comments CASCADE;
DROP TABLE IF EXISTS public.post_likes CASCADE;
DROP TABLE IF EXISTS public.posts CASCADE;
DROP TABLE IF EXISTS public.notices CASCADE;
DROP TABLE IF EXISTS public.timetable CASCADE;
DROP TABLE IF EXISTS public.attendance CASCADE;
DROP TABLE IF EXISTS public.faculty CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- ----------------------------------------------------------------------------
-- 1. PROFILES (Students, Faculty, Staff, Admins)
-- ----------------------------------------------------------------------------
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE, -- linked to auth.users if Supabase auth active
    registration_no VARCHAR(32) UNIQUE NOT NULL,
    full_name VARCHAR(128) NOT NULL,
    role VARCHAR(24) NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'faculty', 'admin', 'alumni', 'staff')),
    department VARCHAR(64) NOT NULL DEFAULT 'School of Computer Science & Engineering',
    program VARCHAR(64) DEFAULT 'B.Tech Computer Science and Engineering',
    section VARCHAR(16) DEFAULT 'K22GF',
    roll_no VARCHAR(16) DEFAULT 'RK22GFB42',
    year_of_study INT DEFAULT 3,
    cgpa NUMERIC(4,2) DEFAULT 8.84,
    avatar_url TEXT DEFAULT 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 100 100''><circle cx=''50'' cy=''50'' r=''50'' fill=''%23F37021''/><circle cx=''50'' cy=''40'' r=''20'' fill=''%23ffffff''/><path d=''M20 90 A30 30 0 0 1 80 90 Z'' fill=''%23ffffff''/></svg>',
    phone VARCHAR(20) DEFAULT '+91 98765 43210',
    email VARCHAR(128) DEFAULT 'alex.12204892@lpu.in',
    hostel VARCHAR(64) DEFAULT 'Boys Hostel 4 (BH-4), Room 312',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. FACULTY DIRECTORY
-- ----------------------------------------------------------------------------
CREATE TABLE public.faculty (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    faculty_code VARCHAR(32) UNIQUE NOT NULL,
    name VARCHAR(128) NOT NULL,
    title VARCHAR(64) NOT NULL DEFAULT 'Assistant Professor',
    department VARCHAR(64) NOT NULL,
    cabin VARCHAR(32) NOT NULL, -- e.g. '38-402'
    building VARCHAR(32) NOT NULL DEFAULT 'Block 38',
    floor INT NOT NULL DEFAULT 4,
    room_number VARCHAR(16) NOT NULL DEFAULT '402',
    email VARCHAR(128) NOT NULL,
    phone VARCHAR(32),
    office_hours VARCHAR(128) DEFAULT 'Mon, Wed, Fri 03:00 PM - 05:00 PM',
    research_areas TEXT[] DEFAULT ARRAY['Artificial Intelligence', 'Graph Algorithms', 'Machine Learning'],
    avatar_url TEXT,
    is_available BOOLEAN DEFAULT TRUE,
    status_note VARCHAR(128) DEFAULT 'Available in cabin for project viva and doubt solving',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. COURSES & TIMETABLE
-- ----------------------------------------------------------------------------
CREATE TABLE public.timetable (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_section VARCHAR(16) NOT NULL DEFAULT 'K22GF',
    course_code VARCHAR(16) NOT NULL, -- e.g. CSE316
    course_name VARCHAR(128) NOT NULL,
    faculty_name VARCHAR(128) NOT NULL,
    faculty_cabin VARCHAR(32) DEFAULT '38-402',
    day_of_week VARCHAR(16) NOT NULL CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room_code VARCHAR(32) NOT NULL, -- e.g. '38-405'
    building VARCHAR(32) NOT NULL DEFAULT 'Block 38',
    floor INT NOT NULL DEFAULT 4,
    slot_type VARCHAR(24) DEFAULT 'Lecture' CHECK (slot_type IN ('Lecture', 'Practical Lab', 'Tutorial', 'Project Mentor')),
    attendance_percentage NUMERIC(5,2) DEFAULT 88.5,
    attendance_status VARCHAR(16) DEFAULT 'Safe (>75%)',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. ATTENDANCE METRICS & DUTY LEAVE
-- ----------------------------------------------------------------------------
CREATE TABLE public.attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    course_code VARCHAR(16) NOT NULL,
    course_name VARCHAR(128) NOT NULL,
    total_lectures INT NOT NULL DEFAULT 40,
    attended_lectures INT NOT NULL DEFAULT 35,
    duty_leaves INT NOT NULL DEFAULT 2,
    medical_leaves INT NOT NULL DEFAULT 0,
    percentage NUMERIC(5,2) GENERATED ALWAYS AS (
        ROUND(((attended_lectures + duty_leaves)::NUMERIC / NULLIF(total_lectures, 0)) * 100, 2)
    ) STORED,
    last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. CAMPUS E-NOTICES & ANNOUNCEMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE public.notices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(256) NOT NULL,
    category VARCHAR(32) NOT NULL CHECK (category IN ('Academic', 'Examination', 'Placement', 'Hostel', 'Sports', 'Event', 'General')),
    department VARCHAR(64) DEFAULT 'Division of Academic Affairs',
    urgency VARCHAR(16) DEFAULT 'normal' CHECK (urgency IN ('low', 'normal', 'high', 'urgent')),
    author VARCHAR(128) DEFAULT 'Office of Registrar',
    body TEXT NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    read_status BOOLEAN DEFAULT FALSE,
    attachment_name VARCHAR(128),
    attachment_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 6. SOCIAL POSTS & STORIES (CAMPUS CIRCLE)
-- ----------------------------------------------------------------------------
CREATE TABLE public.posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    author_name VARCHAR(128) NOT NULL,
    author_avatar TEXT NOT NULL,
    author_role VARCHAR(32) DEFAULT 'Student, CSE',
    content TEXT NOT NULL,
    image_url TEXT,
    location_tag VARCHAR(64), -- e.g. 'Uni-Mall', 'Baldev Raj Mittal Unipolis'
    hashtags TEXT[] DEFAULT ARRAY['#LPU', '#CampusLife'],
    likes_count INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    is_official_club BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.post_likes (
    post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (post_id, user_id)
);

CREATE TABLE public.post_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
    author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    author_name VARCHAR(128) NOT NULL,
    author_avatar TEXT,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_name VARCHAR(64) NOT NULL,
    club_avatar TEXT NOT NULL,
    title VARCHAR(128),
    media_url TEXT NOT NULL,
    link_url TEXT,
    viewed BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '24 hours'),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 7. CAMPUS MESSENGER (CHATS, GROUPS & CROSS-MODULE PINS)
-- ----------------------------------------------------------------------------
CREATE TABLE public.chat_threads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(16) NOT NULL CHECK (type IN ('direct', 'group')),
    name VARCHAR(128) NOT NULL,
    avatar_url TEXT,
    description TEXT,
    badge_count INT DEFAULT 0,
    last_message TEXT,
    last_message_time TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.chat_members (
    thread_id UUID REFERENCES public.chat_threads(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    role VARCHAR(24) DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (thread_id, user_id)
);

CREATE TABLE public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id UUID NOT NULL REFERENCES public.chat_threads(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    sender_name VARCHAR(128) NOT NULL,
    sender_avatar TEXT,
    body TEXT NOT NULL,
    message_type VARCHAR(24) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'location_pin', 'cabin_card', 'document')),
    payload JSONB, -- store {block: 'Block 38', room: '38-405', lat: 31.253609, lng: 75.70367}
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 8. INDOOR GRAPH NAVIGATION (DIJKSTRA & A* ENGINE)
-- ----------------------------------------------------------------------------
CREATE TABLE public.indoor_nodes (
    id VARCHAR(32) PRIMARY KEY, -- e.g. 'N-38-401', 'R-38-405'
    building VARCHAR(32) NOT NULL DEFAULT 'Block 38',
    floor INT NOT NULL DEFAULT 4,
    name VARCHAR(128) NOT NULL,
    node_type VARCHAR(24) NOT NULL CHECK (node_type IN ('room', 'entrance', 'corridor', 'stairs', 'elevator', 'restroom', 'amenity', 'lab', 'cabin')),
    x NUMERIC(8,2) NOT NULL,
    y NUMERIC(8,2) NOT NULL,
    is_accessible BOOLEAN DEFAULT TRUE,
    metadata JSONB DEFAULT '{}'::JSONB
);

CREATE TABLE public.indoor_edges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    building VARCHAR(32) NOT NULL DEFAULT 'Block 38',
    from_node VARCHAR(32) NOT NULL REFERENCES public.indoor_nodes(id) ON DELETE CASCADE,
    to_node VARCHAR(32) NOT NULL REFERENCES public.indoor_nodes(id) ON DELETE CASCADE,
    distance_meters NUMERIC(6,2) NOT NULL,
    edge_type VARCHAR(24) NOT NULL DEFAULT 'corridor' CHECK (edge_type IN ('corridor', 'stairs', 'elevator', 'ramp', 'doorway')),
    is_wheelchair_accessible BOOLEAN DEFAULT TRUE,
    floor_transition BOOLEAN DEFAULT FALSE,
    CONSTRAINT check_distinct_nodes CHECK (from_node != to_node)
);

-- ----------------------------------------------------------------------------
-- 9. OUTDOOR CAMPUS LANDMARKS (GPS & OSRM)
-- ----------------------------------------------------------------------------
CREATE TABLE public.outdoor_landmarks (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    category VARCHAR(32) NOT NULL CHECK (category IN ('academic', 'amenity', 'hostel', 'sports', 'gate', 'administrative', 'food', 'medical')),
    block_number VARCHAR(16),
    latitude NUMERIC(9,6) NOT NULL,
    longitude NUMERIC(9,6) NOT NULL,
    description TEXT,
    image_url TEXT,
    indoor_enabled BOOLEAN DEFAULT FALSE,
    indoor_building_id VARCHAR(32),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 10. UMS WORKFLOWS: DUTY LEAVES, EXAM SEATING PLAN & RMS TICKETS
-- ----------------------------------------------------------------------------
CREATE TABLE public.duty_leaves (
    id VARCHAR(32) PRIMARY KEY,
    student_reg_no VARCHAR(32) NOT NULL DEFAULT '12204892',
    event_date VARCHAR(32) NOT NULL,
    reason TEXT NOT NULL,
    event_name VARCHAR(160) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK (status IN ('approved', 'pending', 'rejected')),
    course_codes TEXT[] NOT NULL DEFAULT ARRAY['CSE316'],
    applied_date VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.exam_seating (
    id VARCHAR(32) PRIMARY KEY,
    student_reg_no VARCHAR(32) NOT NULL DEFAULT '12204892',
    course_code VARCHAR(16) NOT NULL,
    course_name VARCHAR(128) NOT NULL,
    exam_type VARCHAR(24) NOT NULL DEFAULT 'End-Term',
    exam_date VARCHAR(32) NOT NULL,
    exam_time VARCHAR(48) NOT NULL,
    room_code VARCHAR(24) NOT NULL,
    building_code VARCHAR(16) NOT NULL,
    building_name VARCHAR(128) NOT NULL,
    floor INT NOT NULL DEFAULT 1,
    seat_number VARCHAR(48) NOT NULL,
    reporting_time VARCHAR(24) NOT NULL,
    invigilator VARCHAR(96),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.rms_tickets (
    id VARCHAR(32) PRIMARY KEY,
    student_reg_no VARCHAR(32) NOT NULL DEFAULT '12204892',
    category VARCHAR(32) NOT NULL,
    subject VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Resolved')),
    priority VARCHAR(16) NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Normal', 'High', 'Urgent')),
    assigned_to VARCHAR(128) DEFAULT 'Central Student Desk',
    response_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Clean, demo-safe: Anonymous/Public READ, Authenticated WRITE
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.indoor_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.indoor_edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outdoor_landmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.duty_leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_seating ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rms_tickets ENABLE ROW LEVEL SECURITY;

-- Allow anonymous & authenticated users to read all public campus data
CREATE POLICY "Public Read Profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Public Read Faculty" ON public.faculty FOR SELECT USING (true);
CREATE POLICY "Public Read Timetable" ON public.timetable FOR SELECT USING (true);
CREATE POLICY "Public Read Attendance" ON public.attendance FOR SELECT USING (true);
CREATE POLICY "Public Read Notices" ON public.notices FOR SELECT USING (true);
CREATE POLICY "Public Read Posts" ON public.posts FOR SELECT USING (true);
CREATE POLICY "Public Read Post Comments" ON public.post_comments FOR SELECT USING (true);
CREATE POLICY "Public Read Post Likes" ON public.post_likes FOR SELECT USING (true);
CREATE POLICY "Public Read Stories" ON public.stories FOR SELECT USING (true);
CREATE POLICY "Public Read Chat Threads" ON public.chat_threads FOR SELECT USING (true);
CREATE POLICY "Public Read Chat Messages" ON public.chat_messages FOR SELECT USING (true);
CREATE POLICY "Public Read Indoor Nodes" ON public.indoor_nodes FOR SELECT USING (true);
CREATE POLICY "Public Read Indoor Edges" ON public.indoor_edges FOR SELECT USING (true);
CREATE POLICY "Public Read Outdoor Landmarks" ON public.outdoor_landmarks FOR SELECT USING (true);
CREATE POLICY "Public Read Duty Leaves" ON public.duty_leaves FOR SELECT USING (true);
CREATE POLICY "Public Read Exam Seating" ON public.exam_seating FOR SELECT USING (true);
CREATE POLICY "Public Read RMS Tickets" ON public.rms_tickets FOR SELECT USING (true);

-- Allow authenticated and demo users to insert/update messages, posts, duty leaves, and RMS tickets
CREATE POLICY "Public Post Creation" ON public.posts FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Post Likes" ON public.post_likes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Post Comments" ON public.post_comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Chat Messages" ON public.chat_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Duty Leave Insert" ON public.duty_leaves FOR INSERT WITH CHECK (true);
CREATE POLICY "Public RMS Ticket Insert" ON public.rms_tickets FOR INSERT WITH CHECK (true);

-- ============================================================================
-- PRE-SEEDED AUTHENTIC LPU DEMO DATA
-- Runs seamlessly on zero-install & offline fallback
-- ============================================================================

-- Profile: Alex Devgan (Student Representative)
INSERT INTO public.profiles (id, registration_no, full_name, role, department, program, section, roll_no, year_of_study, cgpa, avatar_url, phone, email, hostel)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    '12204892',
    'Alex Devgan',
    'student',
    'School of Computer Science & Engineering',
    'B.Tech Computer Science and Engineering',
    'K22GF',
    'RK22GFB42',
    3,
    8.84,
    'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 100 100''><circle cx=''50'' cy=''50'' r=''50'' fill=''%23F37021''/><circle cx=''50'' cy=''40'' r=''20'' fill=''%23ffffff''/><path d=''M20 90 A30 30 0 0 1 80 90 Z'' fill=''%23ffffff''/></svg>',
    '+91 98765 43210',
    'alex.12204892@lpu.in',
    'Boys Hostel 4 (BH-4), Room 312'
) ON CONFLICT (registration_no) DO NOTHING;

-- Faculty Directory
INSERT INTO public.faculty (id, faculty_code, name, title, department, cabin, building, floor, room_number, email, phone, office_hours, research_areas, avatar_url, is_available, status_note)
VALUES
(
    'f0000000-0000-0000-0000-000000000001',
    'LPU-CSE-101',
    'Dr. Anand Sharma',
    'Professor & HOD (CSE)',
    'School of Computer Science & Engineering',
    '38-402',
    'Block 38',
    4,
    '402',
    'anand.sharma@lpu.co.in',
    '+91 1824 517402',
    'Mon & Thu, 02:00 PM - 04:00 PM',
    ARRAY['Graph Theory', 'Distributed Systems', 'Cloud Computing'],
    'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 100 100''><circle cx=''50'' cy=''50'' r=''50'' fill=''%23F37021''/><text x=''50'' y=''58'' fill=''%23fff'' font-size=''34'' font-weight=''bold'' text-anchor=''middle''>AS</text></svg>',
    true,
    'In cabin - Available for Final Year Capstone review'
),
(
    'f0000000-0000-0000-0000-000000000002',
    'LPU-CSE-108',
    'Prof. Neha Kaur',
    'Associate Professor',
    'School of Computer Science & Engineering',
    '38-405B',
    'Block 38',
    4,
    '405B',
    'neha.kaur@lpu.co.in',
    '+91 1824 517405',
    'Tue & Fri, 10:00 AM - 12:30 PM',
    ARRAY['Deep Learning', 'Computer Vision', 'NLP'],
    'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 100 100''><circle cx=''50'' cy=''50'' r=''50'' fill=''%238B5CF6''/><text x=''50'' y=''58'' fill=''%23fff'' font-size=''34'' font-weight=''bold'' text-anchor=''middle''>NK</text></svg>',
    true,
    'In cabin - Available for INT219 & AI doubt sessions'
),
(
    'f0000000-0000-0000-0000-000000000003',
    'LPU-CSE-124',
    'Dr. Gurpreet Singh',
    'Assistant Professor',
    'School of Computer Science & Engineering',
    '38-301',
    'Block 38',
    3,
    '301',
    'gurpreet.cse@lpu.co.in',
    '+91 1824 517301',
    'Wed & Fri, 03:00 PM - 05:00 PM',
    ARRAY['Cloud Computing', 'Kubernetes', 'DevOps'],
    'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 100 100''><circle cx=''50'' cy=''50'' r=''50'' fill=''%233B82F6''/><text x=''50'' y=''58'' fill=''%23fff'' font-size=''34'' font-weight=''bold'' text-anchor=''middle''>GS</text></svg>',
    false,
    'Taking Cloud Lab in 38-301 until 03:00 PM'
),
(
    'f0000000-0000-0000-0000-000000000004',
    'LPU-MGT-201',
    'Dr. Neha Duggal',
    'Professor & Head of Marketing',
    'Mittal School of Business',
    '32-304',
    'Block 32',
    3,
    '304',
    'neha.duggal@lpu.co.in',
    '+91 1824 517324',
    'Mon & Wed, 03:00 PM - 05:00 PM',
    ARRAY['Digital Marketing', 'Consumer Behaviour', 'Brand Analytics'],
    'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 100 100''><circle cx=''50'' cy=''50'' r=''50'' fill=''%23F59E0B''/><text x=''50'' y=''58'' fill=''%23fff'' font-size=''34'' font-weight=''bold'' text-anchor=''middle''>ND</text></svg>',
    true,
    'In office - Block 32 Suite 304'
) ON CONFLICT (faculty_code) DO NOTHING;

-- Timetable (LPU Slot system)
INSERT INTO public.timetable (course_code, course_name, faculty_name, faculty_cabin, day_of_week, start_time, end_time, room_code, building, floor, slot_type, attendance_percentage, attendance_status)
VALUES
('CSE316', 'Operating Systems Lecture', 'Dr. Anand Sharma', '38-402', 'Monday', '09:00:00', '10:00:00', '38-101', 'Block 38', 1, 'Lecture', 84.0, 'Safe (>75%)'),
('CSE316', 'Operating Systems Practical Lab', 'Prof. Neha Kaur', '38-405B', 'Monday', '10:00:00', '12:00:00', '38-405', 'Block 38', 4, 'Practical Lab', 84.0, 'Safe (>75%)'),
('CSE205', 'Data Structures Lecture', 'Prof. Neha Kaur', '38-405B', 'Monday', '13:00:00', '14:00:00', '34-201', 'Block 34', 2, 'Lecture', 88.0, 'Safe (>75%)'),
('INT219', 'Front End Web Technologies', 'Prof. Sunita Verma', '38-204', 'Monday', '15:00:00', '16:00:00', '38-204', 'Block 38', 2, 'Lecture', 72.0, 'Warning (<75%)'),
('CSE325', 'Microprocessor & Interfacing', 'Dr. Rajesh Mehta', '28-302', 'Tuesday', '09:00:00', '10:00:00', '34-105', 'Block 34', 1, 'Lecture', 91.1, 'Safe (>75%)'),
('MTH401', 'Discrete Mathematics', 'Dr. Gurpreet Singh', '38-301', 'Tuesday', '10:00:00', '11:00:00', '38-301', 'Block 38', 3, 'Lecture', 74.0, 'Warning (<75%)');

-- Notices
INSERT INTO public.notices (title, category, department, urgency, author, body, date, read_status, attachment_name)
VALUES
(
    'Mid-Term Examination Seating Plan & Hall Ticket Available on UMS',
    'Examination',
    'Office of the Controller of Examinations',
    'high',
    'Controller of Examinations',
    'The Mid-Term Examination seating plan for B.Tech Semester 6 has been published on UMS. Students having attendance below 75% in INT219 or MTH401 must clear Duty Leave (DL) or Medical submissions before Friday 05:00 PM to download the admit card.',
    CURRENT_DATE,
    false,
    'MidTerm_Seating_Plan_K22GF.pdf'
),
(
    'Youth Vibe 2026 Mega Cultural Fest: Auditions Open at Unipolis',
    'Event',
    'Division of Student Welfare',
    'normal',
    'Cultural Secretary',
    'Registrations are now open for Western Solo Singing, Battle of Bands, and Street Play at Baldev Raj Mittal Unipolis.',
    CURRENT_DATE,
    false,
    'YouthVibe_2026_Schedule.pdf'
),
(
    'Tier-1 Placement Drive: Microsoft & Amazon OA Registrations',
    'Placement',
    'Division of Career Services',
    'urgent',
    'Placement Cell',
    'Eligible B.Tech CSE/IT students with CGPA >= 8.0 and zero standing backlogs must verify their resume on the placement portal before midnight.',
    CURRENT_DATE - INTERVAL '1 day',
    true,
    'Tier1_Drive_Guidelines.pdf'
);

-- Outdoor Landmarks (LPU Phagwara Campus - Unified IDs & Coordinates matching routing.ts)
INSERT INTO public.outdoor_landmarks (id, name, category, block_number, latitude, longitude, description, image_url, indoor_enabled, indoor_building_id)
VALUES
('block-38', 'Block 38 (School of Computer Science & Engineering)', 'academic', '38', 31.254200, 75.705200, 'Center of engineering excellence, CSE classrooms, AI & Robotics Labs, Faculty Cabins.', 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 400 240''><rect width=''400'' height=''240'' fill=''%231e293b''/><text x=''200'' y=''125'' fill=''%23F37021'' font-size=''22'' font-weight=''bold'' text-anchor=''middle''>Block 38 · CSE</text></svg>', true, 'block-38'),
('block-34', 'Block 34 (School of Technology & Applied Sciences)', 'academic', '34', 31.255200, 75.702800, 'Business management faculties, executive auditoriums, computing labs.', 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 400 240''><rect width=''400'' height=''240'' fill=''%231e293b''/><text x=''200'' y=''125'' fill=''%23F37021'' font-size=''22'' font-weight=''bold'' text-anchor=''middle''>Block 34 · Tech</text></svg>', true, 'block-34'),
('block-32', 'Block 32 (Mittal School of Business & Management)', 'academic', '32', 31.254800, 75.703200, 'Case study rooms, strategy labs, finance floor, and seminar studios.', 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 400 240''><rect width=''400'' height=''240'' fill=''%231e293b''/><text x=''200'' y=''125'' fill=''%23F37021'' font-size=''22'' font-weight=''bold'' text-anchor=''middle''>Block 32 · Business</text></svg>', true, 'block-32'),
('block-35', 'Block 35 (Shanti Devi Mittal Auditorium)', 'amenity', '35', 31.253200, 75.701500, 'Iconic 3,500-seat acoustic concert auditorium and examination center.', 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 400 240''><rect width=''400'' height=''240'' fill=''%231e293b''/><text x=''200'' y=''125'' fill=''%23F37021'' font-size=''22'' font-weight=''bold'' text-anchor=''middle''>Block 35 · Auditorium</text></svg>', true, 'block-35'),
('unipolis', 'Baldev Raj Mittal Unipolis', 'amenity', 'Unipolis', 31.256200, 75.703100, 'Grand open-air amphitheater with 15,000+ seating for mega fests, convocations, and concerts.', 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 400 240''><rect width=''400'' height=''240'' fill=''%231e293b''/><text x=''200'' y=''125'' fill=''%23F37021'' font-size=''22'' font-weight=''bold'' text-anchor=''middle''>Unipolis</text></svg>', false, NULL),
('uni-mall', 'Uni-Mall (Campus Shopping & Food Complex)', 'amenity', 'Mall', 31.253800, 75.703800, 'Multi-floor student lifestyle hub with Domino''s, Subway, stationery, department stores, salon.', 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 400 240''><rect width=''400'' height=''240'' fill=''%231e293b''/><text x=''200'' y=''125'' fill=''%23F37021'' font-size=''22'' font-weight=''bold'' text-anchor=''middle''>Uni-Mall</text></svg>', true, 'uni-mall'),
('central-library', 'Central Library (Dr. APJ Abdul Kalam Library)', 'academic', 'Library', 31.257100, 75.704200, 'Automated central library with over 1.5 million volumes, RFID turnstiles, and 24/7 reading halls.', 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 400 240''><rect width=''400'' height=''240'' fill=''%231e293b''/><text x=''200'' y=''125'' fill=''%23F37021'' font-size=''22'' font-weight=''bold'' text-anchor=''middle''>Central Library</text></svg>', true, 'central-library'),
('uni-hospital', 'Uni-Hospital (24x7 Healthcare Center)', 'medical', 'Hospital', 31.254100, 75.701200, 'Resident doctors, trauma center, pharmacy, ambulance, dentistry.', 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 400 240''><rect width=''400'' height=''240'' fill=''%231e293b''/><text x=''200'' y=''125'' fill=''%2310B981'' font-size=''22'' font-weight=''bold'' text-anchor=''middle''>Uni-Hospital 24x7</text></svg>', false, NULL),
('bh-4', 'Boys Hostel 4 (BH-4 Himalaya)', 'hostel', 'BH-4', 31.260500, 75.705600, 'Multi-tier residential complex with mess, gym, badminton court, laundry.', 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 400 240''><rect width=''400'' height=''240'' fill=''%231e293b''/><text x=''200'' y=''125'' fill=''%23F37021'' font-size=''22'' font-weight=''bold'' text-anchor=''middle''>Boys Hostel 4 (BH-4)</text></svg>', false, NULL),
('gh-1', 'Girls Hostel 1 (GH-1 Mother Teresa)', 'hostel', 'GH-1', 31.257500, 75.706500, 'Secure residential enclave with biometric entry, garden cafeteria, reading lounges.', 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 400 240''><rect width=''400'' height=''240'' fill=''%231e293b''/><text x=''200'' y=''125'' fill=''%23F37021'' font-size=''22'' font-weight=''bold'' text-anchor=''middle''>Girls Hostel 1 (GH-1)</text></svg>', false, NULL),
('gate-1', 'LPU Main Gate 1 (GT Road NH-44)', 'gate', 'Gate 1', 31.251500, 75.704800, 'Grand university entrance from Jalandhar-Delhi National Highway 44.', 'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 400 240''><rect width=''400'' height=''240'' fill=''%231e293b''/><text x=''200'' y=''125'' fill=''%23F37021'' font-size=''22'' font-weight=''bold'' text-anchor=''middle''>Main Gate 1</text></svg>', false, NULL)
ON CONFLICT (id) DO NOTHING;

-- Indoor Graph Nodes (Block 38 Floor 4 CSE - Aligned with indoorGraph.ts)
INSERT INTO public.indoor_nodes (id, building, floor, name, node_type, x, y, is_accessible)
VALUES
('38-4-LIFT-1', 'block-38', 4, 'Elevator 1 (4th Floor)', 'elevator', 440, 230, true),
('38-4-STAIR-W', 'block-38', 4, 'West Stairwell A (4th Floor)', 'stairs', 180, 260, false),
('38-4-STAIR-E', 'block-38', 4, 'East Stairwell B (4th Floor)', 'stairs', 820, 260, false),
('38-4-COR-W', 'block-38', 4, 'West Corridor (4th Floor)', 'corridor', 260, 450, true),
('38-4-COR-C', 'block-38', 4, 'Central Hallway (4th Floor)', 'corridor', 500, 260, true),
('38-4-COR-E', 'block-38', 4, 'East Corridor (4th Floor)', 'corridor', 740, 450, true),
('38-4-38-401', 'block-38', 4, 'AR/VR & Metaverse Experience Lab (38-401)', 'lab', 150, 370, true),
('38-4-38-402', 'block-38', 4, 'Faculty Cabin: Dr. Anand Sharma (38-402)', 'cabin', 340, 490, true),
('38-4-38-405', 'block-38', 4, 'Room 38-405 (Operating Systems Lab)', 'lab', 850, 370, true),
('38-4-38-408', 'block-38', 4, 'Room 38-408 (Seminar Hall 4)', 'room', 150, 170, true),
('38-4-38-412', 'block-38', 4, 'Faculty Cabin: Prof. Gurpreet Singh (38-412)', 'cabin', 660, 490, true),
('38-4-38-415', 'block-38', 4, 'CSE Capstone Project Studio (38-415)', 'room', 850, 170, true),
('38-4-RESTROOM', 'block-38', 4, 'Restrooms & Accessible WC (4th Floor)', 'restroom', 500, 130, true)
ON CONFLICT (id) DO NOTHING;

-- Indoor Edges (Corridor paths, stairs, doorways)
INSERT INTO public.indoor_edges (building, from_node, to_node, distance_meters, edge_type, is_wheelchair_accessible, floor_transition)
VALUES
('block-38', '38-4-STAIR-W', '38-4-COR-W', 12.0, 'stairs', false, false),
('block-38', '38-4-COR-W', '38-4-STAIR-W', 12.0, 'stairs', false, false),
('block-38', '38-4-LIFT-1', '38-4-COR-C', 6.0, 'corridor', true, false),
('block-38', '38-4-COR-C', '38-4-LIFT-1', 6.0, 'corridor', true, false),
('block-38', '38-4-COR-W', '38-4-COR-C', 18.0, 'corridor', true, false),
('block-38', '38-4-COR-C', '38-4-COR-W', 18.0, 'corridor', true, false),
('block-38', '38-4-COR-C', '38-4-COR-E', 18.0, 'corridor', true, false),
('block-38', '38-4-COR-E', '38-4-COR-C', 18.0, 'corridor', true, false),
('block-38', '38-4-COR-E', '38-4-STAIR-E', 12.0, 'stairs', false, false),
('block-38', '38-4-STAIR-E', '38-4-COR-E', 12.0, 'stairs', false, false),
('block-38', '38-4-COR-W', '38-4-38-401', 8.0, 'doorway', true, false),
('block-38', '38-4-38-401', '38-4-COR-W', 8.0, 'doorway', true, false),
('block-38', '38-4-COR-W', '38-4-38-402', 6.0, 'doorway', true, false),
('block-38', '38-4-38-402', '38-4-COR-W', 6.0, 'doorway', true, false),
('block-38', '38-4-COR-E', '38-4-38-405', 8.0, 'doorway', true, false),
('block-38', '38-4-38-405', '38-4-COR-E', 8.0, 'doorway', true, false),
('block-38', '38-4-COR-E', '38-4-38-412', 6.0, 'doorway', true, false),
('block-38', '38-4-38-412', '38-4-COR-E', 6.0, 'doorway', true, false),
('block-38', '38-4-COR-C', '38-4-RESTROOM', 7.0, 'doorway', true, false),
('block-38', '38-4-RESTROOM', '38-4-COR-C', 7.0, 'doorway', true, false);

-- Duty Leaves, Exam Seating, and RMS Tickets
INSERT INTO public.duty_leaves (id, student_reg_no, event_date, reason, event_name, status, course_codes, applied_date)
VALUES
('dl-101', '12204892', '24 Nov 2026', 'Smart India Hackathon Zonal Finals', 'SIH Grand Finale Prototype Presentation', 'approved', ARRAY['CSE316', 'INT219'], '20 Nov 2026'),
('dl-102', '12204892', '29 Nov 2026', 'Robotics Rover Field Trials at Robo Park', 'National Autonomous Drone Challenge', 'pending', ARRAY['MTH401'], '27 Nov 2026')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.exam_seating (id, student_reg_no, course_code, course_name, exam_type, exam_date, exam_time, room_code, building_code, building_name, floor, seat_number, reporting_time, invigilator)
VALUES
('exam-cse316', '12204892', 'CSE316', 'Operating Systems & Concurrency', 'End-Term', '10 Dec 2026', '09:30 AM - 12:30 PM', '38-405', '38', 'Block 38 (School of CSE)', 4, 'Row B · Seat 14', '09:00 AM', 'Dr. Anand Sharma'),
('exam-int219', '12204892', 'INT219', 'Front End Web Technologies & React', 'Practical', '12 Dec 2026', '01:30 PM - 04:30 PM', '38-204', '38', 'Block 38 (School of CSE)', 2, 'Workstation #22', '01:10 PM', 'Prof. Sunita Verma'),
('exam-cse325', '12204892', 'CSE325', 'Microprocessor & Embedded Interfacing', 'End-Term', '15 Dec 2026', '09:30 AM - 12:30 PM', '34-201', '34', 'Block 34 (School of Technology)', 2, 'Row D · Seat 08', '09:00 AM', 'Dr. Rajesh Mehta'),
('exam-pea305', '12204892', 'PEA305', 'Analytical Skills & Quantitative Aptitude', 'End-Term', '18 Dec 2026', '09:30 AM - 11:30 AM', '35-101', '35', 'Block 35 (Shanti Devi Mittal Auditorium)', 1, 'Zone East · Seat C-112', '08:50 AM', 'Prof. Harish Kapoor')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.rms_tickets (id, student_reg_no, category, subject, description, status, priority, assigned_to, response_note)
VALUES
('RMS-2026-1042', '12204892', 'Academic', 'Duty Leave attendance reflection for INT219', 'Participated in Smart India Hackathon Zonal Finals on 24 Nov 2026 (DL-101 approved). Requesting UMS attendance sync.', 'In Progress', 'High', 'CSE Academic Coordinator (Cabin 38-110)', 'Verified event certificate. Sync scheduled in tonight''s UMS batch update.'),
('RMS-2026-0988', '12204892', 'Hostel', 'BH-4 Room 312 Study Lamp & LAN Port Check', 'Ethernet wall port B in BH-4 Room 312 intermittently drops speed.', 'Resolved', 'Normal', 'Hostel IT Maintenance (BH-4)', 'Replaced RJ45 keystone module and verified 300 Mbps link.'),
('RMS-2026-1091', '12204892', 'IT & Wi-Fi', 'LPU-Campus-5G Eduroam Certificate Renewal', 'Need renewed RADIUS profile instructions for Ubuntu 24.04 laptop.', 'Open', 'Normal', 'Central IT Helpdesk (Block 38 GF)', NULL)
ON CONFLICT (id) DO NOTHING;

-- Chat Threads
INSERT INTO public.chat_threads (id, type, name, description, avatar_url, last_message, last_message_time)
VALUES
(
    'c0000000-0000-0000-0000-000000000001',
    'group',
    'CSE Sec K22GF Official',
    'Official academic discussion for B.Tech CSE Section K22GF',
    'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 100 100''><circle cx=''50'' cy=''50'' r=''50'' fill=''%23F37021''/><text x=''50'' y=''58'' fill=''%23fff'' font-size=''30'' font-weight=''bold'' text-anchor=''middle''>K22</text></svg>',
    'Dr. Sharma: Capstone review will begin at 02:00 PM sharp in Block 38-402.',
    NOW() - INTERVAL '10 minutes'
),
(
    'c0000000-0000-0000-0000-000000000002',
    'group',
    'Hostel BH-4 Boys',
    'Wing 3rd Floor study & mess coordination',
    'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 100 100''><circle cx=''50'' cy=''50'' r=''50'' fill=''%2310B981''/><text x=''50'' y=''58'' fill=''%23fff'' font-size=''30'' font-weight=''bold'' text-anchor=''middle''>BH4</text></svg>',
    'Anyone going to Uni-Mall for dinner after evening lab?',
    NOW() - INTERVAL '35 minutes'
),
(
    'c0000000-0000-0000-0000-000000000003',
    'direct',
    'Dr. Anand Sharma',
    'Professor & HOD, Block 38-402',
    'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 100 100''><circle cx=''50'' cy=''50'' r=''50'' fill=''%23F37021''/><text x=''50'' y=''58'' fill=''%23fff'' font-size=''34'' font-weight=''bold'' text-anchor=''middle''>AS</text></svg>',
    'Alex, please bring the algorithm benchmark report to cabin 38-402.',
    NOW() - INTERVAL '2 hours'
) ON CONFLICT (id) DO NOTHING;

-- Chat Messages
INSERT INTO public.chat_messages (thread_id, sender_name, sender_avatar, body, message_type, payload)
VALUES
(
    'c0000000-0000-0000-0000-000000000001',
    'Dr. Anand Sharma',
    'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 100 100''><circle cx=''50'' cy=''50'' r=''50'' fill=''%23F37021''/><text x=''50'' y=''58'' fill=''%23fff'' font-size=''34'' font-weight=''bold'' text-anchor=''middle''>AS</text></svg>',
    'Reminder: CSE316 Lecture is in Room 38-405 today at 09:00 AM.',
    'location_pin',
    '{"building": "Block 38", "room": "38-405", "floor": 4, "title": "Room 38-405 Lecture Hall"}'::JSONB
),
(
    'c0000000-0000-0000-0000-000000000001',
    'Alex Devgan',
    'data:image/svg+xml;charset=UTF-8,<svg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 100 100''><circle cx=''50'' cy=''50'' r=''50'' fill=''%23F37021''/><text x=''50'' y=''58'' fill=''%23fff'' font-size=''34'' font-weight=''bold'' text-anchor=''middle''>AD</text></svg>',
    'Here is Dr. Sharma cabin location for anyone submitting the synopsis.',
    'cabin_card',
    '{"faculty": "Dr. Anand Sharma", "cabin": "38-402", "building": "Block 38", "floor": 4}'::JSONB
);

-- End of Schema
