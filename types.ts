export enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  PARENT = 'PARENT',
  STUDENT = 'STUDENT'
}

export type Department = 'CSE' | 'ECE' | 'EEE' | 'MECH' | 'IT' | 'AI/ML';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  department?: Department; // Optional for admin/parent
}

export interface Student extends User {
  department: Department;
  year: string;      // e.g., "2nd Year"
  semester: string;  // e.g., "Sem 4"
  section: string;
  rollNumber: string; // e.g., "22CSE045"
  attendancePercentage: number;
  feeStatus: 'PAID' | 'PENDING' | 'OVERDUE';
  gpa: number; // CGPA in Indian context usually
  parentId: string;
  admissionDate: string;
  phone: string;
  address: string;
  parents: {
    father: string;
    mother: string;
  };
}

export interface Teacher extends User {
  department: Department;
  employeeId: string; // e.g., "FAC1023"
  designation: string; // e.g., "Assistant Professor"
  subject: string;
  classes: string[];
  phone: string;
}

export interface ClassSession {
  id: string;
  subject: string;
  teacherId: string;
  startTime: string; // HH:mm
  endTime: string;
  day: string;
  room: string;
  department: Department;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  amount: number;
  dueDate: string;
  status: 'PAID' | 'PENDING' | 'OVERDUE';
  title: string;
}

export interface ExamResult {
  id: string;
  studentId: string;
  subject: string;
  marks: number;
  totalMarks: number;
  grade: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface StatCardProps {
  title: string;
  value: string | number;
  trend?: string;
  trendUp?: boolean;
  icon: React.ReactNode;
  color: string;
}