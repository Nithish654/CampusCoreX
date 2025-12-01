import { UserRole, Student, Teacher, FeeRecord, ExamResult, Department } from './types';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  DollarSign, 
  Calendar, 
  FileText,
  MessageSquare,
  Settings,
  LayoutDashboard,
  BrainCircuit,
  Building2 // Added for Departments
} from 'lucide-react';

export const DEPARTMENTS: Department[] = ['CSE', 'ECE', 'EEE', 'MECH', 'IT', 'AI/ML'];

// --- TAMIL LOCALIZATION DATA ---

const TAMIL_MALE_NAMES = [
  'Karthik', 'Senthil', 'Saravanan', 'Muthu', 'Raja', 'Ganesh', 'Dinesh', 'Suresh', 'Ramesh', 'Vijay',
  'Ajith', 'Surya', 'Vikram', 'Dhanush', 'Siva', 'Bala', 'Murugan', 'Arun', 'Ashok', 'Manikandan',
  'Aravind', 'Prabhu', 'Prakash', 'Vignesh', 'Harish', 'Naveen', 'Kumar', 'Rajesh', 'Anand', 'Gokul',
  'Aadhithya', 'Rohan', 'Nithin', 'Kavin', 'Arjun', 'Mohanraj', 'Sai'
];

const TAMIL_FEMALE_NAMES = [
  'Lakshmi', 'Meenakshi', 'Priya', 'Divya', 'Deepa', 'Kavitha', 'Anitha', 'Sangeetha', 'Revathi', 'Gayathri',
  'Nithya', 'Ramya', 'Swathi', 'Keerthana', 'Aishwarya', 'Janani', 'Bhavani', 'Indhu', 'Malathi', 'Selvi',
  'Vidhya', 'Sindhu', 'Preethi', 'Sneha', 'Yamini', 'Monisha', 'Nandhini', 'Lavanya', 'Sandhya', 'Mahalakshmi',
  'Sanjana', 'Ananya', 'Kavya'
];

const TAMIL_LAST_NAMES = [
  'Raman', 'Krishnan', 'Natarajan', 'Subramanian', 'Ranganathan', 'Viswanathan', 'Murugesan', 'Ganesan',
  'Pillai', 'Reddy', 'Naidu', 'Gounder', 'Iyer', 'Iyengar', 'Chettiar', 'Mudaliar', 'Nadar', 'Thevar',
  'Raj', 'Kumar', 'Selvam', 'Pandian', 'Velu', 'Swamy', 'Moorthy', 'Chandran', 'Verma', 'Gupta', 'Patel', 'Nair'
];

// Specific formatted names from brief
const SPECIFIC_STUDENT_NAMES = [
    'Aadhithya R', 'Sanjana K', 'Priya Sharma', 'Aarav Nair', 'Lakshmi Devi', 'Karthik Subramanian', 
    'Rohan Verma', 'Meera Gupta', 'Sneha Reddy', 'Harish Patel', 'Nithin Raj', 'Dheepa Vasan', 
    'Vignesh Kumar', 'Ananya Prasad', 'Bala Selvam', 'Ramya S', 'Kavin Manohar', 'Meenakshi R', 
    'Ganeshan P', 'Vidhya S', 'Nandhini M', 'Arjun S', 'Kavya R', 'Prakash S', 'Mohanraj K', 
    'Divya L', 'Surya K', 'Sangeetha P', 'Vijayalakshmi R', 'Sai Karthik'
];

const TN_CITIES = [
  'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Erode', 'Vellore',
  'Thoothukudi', 'Dindigul', 'Thanjavur', 'Ranipet', 'Sivakasi', 'Karur', 'Ooty', 'Hosur'
];

const TN_AREAS = [
  'Anna Nagar', 'T. Nagar', 'Adyar', 'Mylapore', 'Velachery', 'Gandhipuram', 'Peelamedu', 'RS Puram',
  'KK Nagar', 'Simmakkal', 'Anna Salai', 'Mount Road', 'Chromepet', 'Tambaram', 'Guindy', 'Ram Nagar', 
  'MGR Street', 'Gandhi Street', 'Nehru Street'
];

const TEACHER_TITLES = ['Dr.', 'Prof.', 'Mr.', 'Mrs.', 'Ms.', 'Asst. Prof.'];
const TEACHER_DESIGNATIONS = ['Assistant Professor', 'Associate Professor', 'Professor', 'HOD', 'Lab Instructor', 'Lecturer', 'Placement Officer'];

const SUBJECTS_BY_DEPT: Record<Department, string[]> = {
  'CSE': ['Data Structures', 'Algorithms', 'OS', 'Database Systems', 'Compiler Design'],
  'ECE': ['Signals & Systems', 'Digital Electronics', 'Microprocessors', 'VLSI', 'Analog Circuits'],
  'EEE': ['Circuit Theory', 'Power Systems', 'Control Systems', 'Electrical Machines', 'Power Electronics'],
  'MECH': ['Thermodynamics', 'Fluid Mechanics', 'Kinematics', 'Machine Design', 'Manufacturing'],
  'IT': ['Web Technologies', 'Software Engineering', 'Networking', 'Cyber Security', 'Cloud Computing'],
  'AI/ML': ['Machine Learning', 'Deep Learning', 'Neural Networks', 'NLP', 'Computer Vision']
};

const SPECIFIC_FACULTY = [
    { name: 'Rajan Muthu', designation: 'HOD', title: 'Dr.' },
    { name: 'Kanaka Raj', designation: 'Professor', title: 'Prof.' },
    { name: 'Sujatha N', designation: 'Assistant Professor', title: 'Asst. Prof.' },
    { name: 'Krishna Ram', designation: 'Professor', title: 'Dr.' },
    { name: 'Sundar Bala', designation: 'Professor', title: 'Prof.' },
    { name: 'Lalitha Raman', designation: 'HOD', title: 'Dr.' },
    { name: 'Mohan Singh', designation: 'Lab Instructor', title: 'Mr.' },
    { name: 'Meena Jothi', designation: 'Assistant Professor', title: 'Mrs.' },
    { name: 'Bharat Komal', designation: 'Admin', title: 'Mr.' },
    { name: 'Balasundaram', designation: 'Professor', title: 'Prof.' },
    { name: 'Vijay Loghan', designation: 'Assistant Professor', title: 'Dr.' },
    { name: 'Selvi Nelson', designation: 'Lecturer', title: 'Ms.' },
    { name: 'Kamalraj', designation: 'Assistant Professor', title: 'Mr.' },
    { name: 'Kavitha Selvan', designation: 'Placement Officer', title: 'Mrs.' },
    { name: 'Ananth Raj', designation: 'Professor', title: 'Dr.' }
];

const getRandom = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// Helper to generate year/sem logic
const getYearSem = () => {
  const yearNum = getRandomInt(1, 4);
  const sem = (yearNum * 2) - getRandomInt(0, 1);
  const yearStr = yearNum === 1 ? '1st Year' : yearNum === 2 ? '2nd Year' : yearNum === 3 ? '3rd Year' : '4th Year';
  return { year: yearStr, semester: `Sem ${sem}` };
};

// Helper for address
const getTamilAddress = () => {
    const city = getRandom(TN_CITIES);
    const pinStart = city === 'Chennai' ? '600' : city === 'Coimbatore' ? '641' : '625';
    const pin = `${pinStart}${getRandomInt(100, 999)}`;
    return `No. ${getRandomInt(1, 150)}, ${getRandom(TN_AREAS)}, ${city} - ${pin}`;
};

// Helper for parents
const getTamilParents = (studentLastName: string) => {
    // If student has initial instead of last name, generate a father's name
    const fatherName = studentLastName.length <= 2 
        ? `${getRandom(TAMIL_MALE_NAMES)} ${getRandom(TAMIL_LAST_NAMES)}` 
        : `${getRandom(TAMIL_MALE_NAMES)} ${studentLastName}`;
    const motherName = getRandom(TAMIL_FEMALE_NAMES);
    return { father: fatherName, mother: motherName };
};

// Generate Students (Random count per dept = 120+ total)
export const MOCK_STUDENTS: Student[] = [];
let studentNameIndex = 0;

DEPARTMENTS.forEach((dept, deptIndex) => {
  // Randomize student count between 15 and 25 per department
  const studentCount = getRandomInt(15, 25);
  
  for (let i = 0; i < studentCount; i++) {
    let name: string;
    // Use specific list for first few students
    if (studentNameIndex < SPECIFIC_STUDENT_NAMES.length) {
        name = SPECIFIC_STUDENT_NAMES[studentNameIndex];
        studentNameIndex++;
    } else {
        const isMale = Math.random() > 0.45;
        const firstName = getRandom(isMale ? TAMIL_MALE_NAMES : TAMIL_FEMALE_NAMES);
        const lastName = Math.random() > 0.5 ? getRandom(TAMIL_LAST_NAMES) : getRandom(['S', 'K', 'M', 'P', 'R', 'A']); // Initials
        name = `${firstName} ${lastName}`;
    }

    const feeStatusRoll = Math.random();
    let feeStatus: 'PAID' | 'PENDING' | 'OVERDUE' = 'PAID';
    if (feeStatusRoll > 0.8) feeStatus = 'OVERDUE';
    else if (feeStatusRoll > 0.6) feeStatus = 'PENDING';

    const { year, semester } = getYearSem();
    // Generate Roll Number: 2 digits year + DEPT + 3 digits
    const admitYear = 2024 - parseInt(year[0]);
    const rollNumber = `${admitYear.toString().slice(-2)}${dept}${String(i + 1).padStart(3, '0')}`;
    
    // Extract last name for email/parent logic
    const nameParts = name.split(' ');
    const lastNamePart = nameParts.length > 1 ? nameParts[nameParts.length - 1] : 'S';
    const emailName = name.replace(/ /g, '.').replace(/\.\./g, '.').toLowerCase();

    MOCK_STUDENTS.push({
      id: `s-${dept}-${i}`,
      name: name,
      email: `${emailName}${i}@edsphere.edu.in`,
      role: UserRole.STUDENT,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${dept}${i}`,
      department: dept,
      year: year,
      semester: semester,
      section: getRandom(['A', 'B', 'C']),
      rollNumber: rollNumber,
      attendancePercentage: getRandomInt(60, 100),
      feeStatus,
      gpa: Number((Math.random() * (10.0 - 6.0) + 6.0).toFixed(2)), // CGPA scale of 10
      parentId: `p-${dept}-${i}`,
      admissionDate: `${admitYear}-08-15`,
      phone: `+91 ${getRandomInt(90000, 99999)} ${getRandomInt(10000, 99999)}`,
      address: getTamilAddress(),
      parents: getTamilParents(lastNamePart)
    });
  }
});

// Generate Faculty (5 per dept = 30 total)
export const MOCK_TEACHERS: Teacher[] = [];
let facultyIndex = 0;

DEPARTMENTS.forEach((dept, i) => {
  const subjects = SUBJECTS_BY_DEPT[dept];
  for (let j = 0; j < 5; j++) {
     let name: string;
     let title: string;
     let designation: string;

     if (facultyIndex < SPECIFIC_FACULTY.length) {
         const specific = SPECIFIC_FACULTY[facultyIndex];
         name = specific.name;
         title = specific.title;
         designation = specific.designation;
         facultyIndex++;
     } else {
         const isMale = Math.random() > 0.4;
         const firstName = getRandom(isMale ? TAMIL_MALE_NAMES : TAMIL_FEMALE_NAMES);
         const lastName = getRandom(TAMIL_LAST_NAMES);
         title = getRandom(TEACHER_TITLES);
         designation = getRandom(TEACHER_DESIGNATIONS);
         name = `${firstName} ${lastName}`;
     }
     
     const emailName = name.replace(/ /g, '.').toLowerCase();

     MOCK_TEACHERS.push({
       id: `t-${dept}-${j}`,
       name: `${title} ${name}`,
       email: `${emailName}@edsphere.edu.in`,
       role: UserRole.TEACHER,
       avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=teach${dept}${j}`,
       department: dept,
       employeeId: `FAC${2000 + i * 10 + j}`,
       designation: designation,
       subject: getRandom(subjects),
       classes: [`${dept}-II-A`, `${dept}-III-B`],
       phone: `+91 98${getRandomInt(10000000, 99999999)}`
     });
  }
});

// Generate Fees matching students
export const MOCK_FEES: FeeRecord[] = MOCK_STUDENTS.map(student => ({
  id: `f-${student.id}`,
  studentId: student.id,
  amount: 85000, // INR
  dueDate: '2024-06-01',
  status: student.feeStatus,
  title: 'Semester Tuition Fee'
}));

// Generate Exams for a few students
export const MOCK_EXAMS: ExamResult[] = MOCK_STUDENTS.slice(0, 50).map(student => ({
  id: `e-${student.id}`,
  studentId: student.id,
  subject: SUBJECTS_BY_DEPT[student.department][0],
  marks: getRandomInt(40, 100),
  totalMarks: 100,
  grade: 'A' // Simplified
}));

export const NAV_ITEMS = {
  [UserRole.ADMIN]: [
    { label: 'Dashboard', icon: LayoutDashboard, id: 'dashboard' },
    { label: 'Students', icon: GraduationCap, id: 'students' },
    { label: 'Faculty', icon: Users, id: 'teachers' }, // Renamed to Faculty
    { label: 'Departments', icon: Building2, id: 'departments' },
    { label: 'Fees Collection', icon: DollarSign, id: 'fees' },
    { label: 'AI Recommendations', icon: BrainCircuit, id: 'ai-analytics' },
    { label: 'Institute Settings', icon: Settings, id: 'settings' },
  ],
  [UserRole.TEACHER]: [
    { label: 'Dashboard', icon: LayoutDashboard, id: 'dashboard' },
    { label: 'My Classes', icon: Users, id: 'classes' },
    { label: 'Attendance', icon: Calendar, id: 'attendance' },
    { label: 'Marks Entry', icon: FileText, id: 'exams' },
    { label: 'AI Helper', icon: BrainCircuit, id: 'ai-helper' },
  ],
  [UserRole.STUDENT]: [
    { label: 'Dashboard', icon: LayoutDashboard, id: 'dashboard' },
    { label: 'Timetable', icon: Calendar, id: 'timetable' },
    { label: 'Notes', icon: BookOpen, id: 'homework' },
    { label: 'Fee Payment', icon: DollarSign, id: 'fees' },
  ],
  [UserRole.PARENT]: [
    { label: 'Dashboard', icon: LayoutDashboard, id: 'dashboard' },
    { label: 'Child Progress', icon: GraduationCap, id: 'progress' },
    { label: 'Fee Payment', icon: DollarSign, id: 'fees' },
    { label: 'Messages', icon: MessageSquare, id: 'messages' },
  ]
};
