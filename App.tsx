/// <reference types="vite/client" />
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabaseClient';
import { GoogleGenerativeAI } from "@google/generative-ai"; 
import { 
  Menu, X, Bell, Search, LogOut, ChevronRight, 
  Sparkles,  MessageCircle, Send, Plus, Download,
  User, CreditCard, Calendar as CalendarIcon, FileText,
  BrainCircuit, Settings, LayoutDashboard, GraduationCap, Users, DollarSign, BookOpen,
  Filter, ChevronLeft, Building2, MoreVertical, ShoppingBag, Activity,
  Sun, Moon, CheckCircle, AlertCircle, Trash2, Edit2, Mail
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { UserRole, Student, Teacher, Department } from './types';
import { MOCK_STUDENTS, MOCK_TEACHERS, MOCK_FEES, NAV_ITEMS, MOCK_EXAMS } from './constants';

// --- CONSTANTS ---
const APP_DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'IT', 'AI/ML'];

// --- GEMINI AI SERVICE ---
const GeminiService = {
  getGeminiResponse: async (prompt: string) => {
    let apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
    apiKey = apiKey.replace(/[<>]/g, "").trim();

    if (!apiKey) {
      console.error("API Key is missing or empty after sanitization.");
      return "System Error: API Key is missing. Check .env.local";
    }

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error: any) {
      console.error("Gemini Raw Error:", error);
      if (error.message?.includes('400')) {
        return "API Key Error: The key provided is invalid. Please check your .env.local file.";
      }
      return "I am having trouble connecting to the internet. Please try again.";
    }
  },
  
  predictFeeDefaulters: async (students: any[]) => {
    let apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
    apiKey = apiKey.replace(/[<>]/g, "").trim();
    if (!apiKey) return "API Key missing.";

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      const studentData = students.slice(0, 20).map(s => 
        `${s.name} (${s.department}, Fee: ${s.feeStatus}, Att: ${s.attendancePercentage}%)`
      ).join('\n');
      
      const prompt = `Analyze this student data for risk:\n${studentData}\n\nIdentify 3 students at risk of defaulting or dropping out. Be brief.`;
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      return "Unable to analyze data due to connection error.";
    }
  }
};

// --- THEME HOOK ---
const useTheme = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('edsphere_theme');
    if (stored === 'light' || stored === 'dark') return stored;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'dark'; 
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('edsphere_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return { theme, toggleTheme };
};

// --- HELPER FUNCTIONS ---
const formatINR = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

// --- SHARED UI COMPONENTS ---
const Button = ({ children, onClick, variant = 'primary', className = '', ...props }: any) => {
  const baseStyle = "px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed justify-center text-sm active:scale-95";
  const variants = {
    primary: "bg-primary-600 text-white hover:bg-primary-500 shadow-lg shadow-primary-900/20",
    secondary: "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 dark:bg-dark-700 dark:text-dark-200 dark:hover:bg-dark-600 dark:border-dark-600",
    danger: "bg-red-50 text-red-500 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-500 dark:hover:bg-red-500/20",
    ghost: "bg-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-dark-400 dark:hover:bg-dark-800 dark:hover:text-white"
  };
  return (
    <button className={`${baseStyle} ${variants[variant as keyof typeof variants]} ${className}`} onClick={onClick} {...props}>
      {children}
    </button>
  );
};

const Card = ({ children, className = '' }: any) => (
  <div className={`bg-white dark:bg-dark-800 rounded-2xl border border-gray-200 dark:border-dark-700/50 p-4 sm:p-6 shadow-sm dark:shadow-none transition-colors duration-300 ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, type = 'success' }: any) => {
  const colors = {
    success: 'bg-green-50 text-green-600 border border-green-200 dark:bg-accent-green/10 dark:text-accent-green dark:border-accent-green/20',
    warning: 'bg-orange-50 text-orange-600 border border-orange-200 dark:bg-accent-orange/10 dark:text-accent-orange dark:border-accent-orange/20',
    danger: 'bg-red-50 text-red-600 border border-red-200 dark:bg-red-500/10 dark:text-red-500 dark:border-red-500/20',
    neutral: 'bg-gray-100 text-gray-600 dark:bg-dark-600 dark:text-dark-200',
    blue: 'bg-indigo-50 text-indigo-600 border border-indigo-200 dark:bg-primary-500/10 dark:text-primary-400 dark:border-primary-500/20'
  };
  return (
    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${colors[type as keyof typeof colors]}`}>
      {children}
    </span>
  );
};

const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
  <Card className="hover:border-primary-500/30 dark:hover:border-dark-600 transition-all group">
    <div className="flex items-start justify-between">
      <div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${color.replace('bg-', 'bg-opacity-10 bg-')} dark:${color.replace('bg-', 'bg-opacity-20 bg-')} ${color.replace('bg-', 'text-')}`}>
           <Icon className="w-5 h-5" />
        </div>
        <p className="text-sm font-medium text-gray-500 dark:text-dark-400">{title}</p>
        <h3 className="text-2xl font-bold mt-1 text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{value}</h3>
      </div>
      {trend && (
         <div className={`text-xs font-medium px-2 py-1 rounded-lg ${
           trend.includes('+') || trend.includes('Full') || trend.includes('Real')
           ? 'bg-green-50 text-green-600 dark:bg-accent-green/10 dark:text-accent-green' 
           : 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-500'
         }`}>
            {trend}
         </div>
      )}
    </div>
  </Card>
);

const ThemeToggle = ({ theme, toggleTheme }: { theme: 'light' | 'dark', toggleTheme: () => void }) => {
  const isDark = theme === 'dark';
  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className="p-2.5 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-dark-700 dark:text-dark-400 dark:hover:bg-dark-600 dark:hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-primary-500"
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      <div className="relative w-5 h-5">
        <Sun className={`w-5 h-5 absolute inset-0 transform transition-all duration-300 ${isDark ? 'rotate-90 opacity-0 scale-50' : 'rotate-0 opacity-100 scale-100'}`} />
        <Moon className={`w-5 h-5 absolute inset-0 transform transition-all duration-300 ${isDark ? 'rotate-0 opacity-100 scale-100' : '-rotate-90 opacity-0 scale-50'}`} />
      </div>
    </button>
  );
};

// --- MODAL & TOAST COMPONENTS ---
const Modal = ({ isOpen, onClose, title, children, footer }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-lg z-10 transform transition-all scale-100 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-dark-700 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500 dark:text-dark-400" />
          </button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {children}
        </div>
        {footer && (
          <div className="p-4 border-t border-gray-200 dark:border-dark-700 bg-gray-50 dark:bg-dark-900/50 flex justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

const Toast = ({ message, type = 'success', onClose }: any) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-500" />,
    error: <AlertCircle className="w-5 h-5 text-red-500" />,
    info: <Activity className="w-5 h-5 text-primary-500" />
  };

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[70] bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 shadow-xl rounded-xl p-3 flex items-center gap-3 animate-slide-down">
      {icons[type as keyof typeof icons]}
      <p className="text-sm font-medium text-gray-900 dark:text-white pr-2">{message}</p>
    </div>
  );
};

// --- AI CHAT WIDGET ---
const AIChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: 'Namaste! I am the EduSphere AI assistant. Ask me about fees, attendance, or student performance.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    const context = `
      You are an AI assistant for an Indian College CRM. 
      Total Students: 120+. Total Faculty: 30+. Departments: ${APP_DEPARTMENTS.join(', ')}.
      Currency: INR (₹).
      Answer briefly and professionally in the Indian academic context.
    `;
    
    const response = await GeminiService.getGeminiResponse(context + "\nUser Query: " + userMsg);
    setMessages(prev => [...prev, { role: 'model', text: response }]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-50 flex flex-col items-end">
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-primary-600 hover:bg-primary-500 text-white p-4 rounded-full shadow-lg shadow-primary-900/50 transition-all transform hover:scale-105 flex items-center justify-center"
        >
          <Sparkles className="w-6 h-6" />
        </button>
      )}

      {isOpen && (
        <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-[90vw] sm:w-96 flex flex-col border border-gray-200 dark:border-dark-700 overflow-hidden transition-colors duration-300 h-[500px] sm:h-[600px] max-h-[80vh]">
          <div className="bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-dark-700 p-4 flex justify-between items-center text-gray-900 dark:text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              <span className="font-semibold">EduSphere AI</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-gray-100 dark:hover:bg-dark-700 p-1 rounded-lg text-gray-500 dark:text-dark-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-dark-900/50 scrollbar-hide">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  m.role === 'user' 
                    ? 'bg-primary-600 text-white rounded-br-none' 
                    : 'bg-white dark:bg-dark-700 text-gray-700 dark:text-dark-200 border border-gray-200 dark:border-transparent rounded-bl-none'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                 <div className="bg-gray-200 dark:bg-dark-700 text-gray-500 dark:text-dark-400 p-2 rounded-xl text-xs animate-pulse">Thinking...</div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t border-gray-200 dark:border-dark-700 bg-white dark:bg-dark-800">
            <div className="flex items-center gap-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask anything..."
                className="flex-1 border border-gray-300 dark:border-dark-600 bg-gray-50 dark:bg-dark-900 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-dark-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent focus:outline-none transition-all"
              />
              <button 
                onClick={handleSend}
                disabled={loading}
                className="bg-primary-600 text-white p-2.5 rounded-xl hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- PAGE COMPONENTS ---

const StudentsPage = ({ students, setStudents, showToast }: any) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', department: 'CSE', year: '1st Year' });
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);

  const itemsPerPage = 8;

  const filteredStudents = students.filter((student: Student) => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = deptFilter === 'All' || student.department === deptFilter;
    const matchesStatus = statusFilter === 'All' || student.feeStatus === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const paginatedStudents = filteredStudents.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleAddStudent = async () => {
    if(!newStudent.name) return;
    const rollNo = `24${newStudent.department}${Math.floor(Math.random() * 1000)}`;
    const studentId = `stu_${newStudent.department.toLowerCase()}_1_${Date.now()}`;
    const { data, error } = await supabase.from('students').insert([{ id: studentId, name: newStudent.name, department: newStudent.department, year: newStudent.year, email: `${newStudent.name.replace(/ /g,'.').toLowerCase()}@campuscorex.edu`, roll_number: rollNo, semester: 'Sem 1', section: 'A' }]).select();
    
    if (error) showToast("Error: " + error.message, "error");
    else {
        const s = data[0];
        setStudents([{ id: s.id, name: s.name, email: s.email, role: 'student', avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.id}`, department: s.department, year: s.year, semester: 'Sem 1', section: 'A', rollNumber: s.roll_number, attendancePercentage: 100, feeStatus: 'PENDING', gpa: 0, admissionDate: new Date().toISOString(), parents: { father: 'Parent', mother: 'Parent' } }, ...students]);
        setIsAddModalOpen(false); showToast("Student added!", "success"); setNewStudent({ name: '', department: 'CSE', year: '1st Year' });
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('students').delete().eq('id', id);
    if (error) showToast("Error deleting: " + error.message, "error");
    else { setStudents(students.filter((s: Student) => s.id !== id)); showToast("Student record deleted.", "info"); setActionMenuOpen(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Student Directory</h2>
          <p className="text-gray-500 dark:text-dark-400">Manage all {students.length} students across departments</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}><Plus className="w-4 h-4" /> <span className="hidden sm:inline">Add Student</span><span className="sm:hidden">Add</span></Button>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-dark-400 w-5 h-5" />
            <input 
              type="text"
              placeholder="Search by Name or Roll No..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-dark-700 border border-gray-200 dark:border-dark-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <select 
              className="bg-gray-50 dark:bg-dark-700 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors w-full sm:w-auto"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="All">All Departments</option>
              {APP_DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select 
              className="bg-gray-50 dark:bg-dark-700 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors w-full sm:w-auto"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Fee Status</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="OVERDUE">Overdue</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-separate border-spacing-y-2 whitespace-nowrap">
            <thead>
              <tr className="text-gray-500 dark:text-dark-400 text-sm">
                <th className="py-2 px-4 font-medium">Student Info</th>
                <th className="py-2 px-4 font-medium">Department</th>
                <th className="py-2 px-4 font-medium">Year / Sem</th>
                <th className="py-2 px-4 font-medium">CGPA</th>
                <th className="py-2 px-4 font-medium">Attendance</th>
                <th className="py-2 px-4 font-medium">Fee Status</th>
                <th className="py-2 px-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedStudents.length > 0 ? paginatedStudents.map((student: Student) => (
                <tr key={student.id} className="bg-gray-50 dark:bg-dark-700/50 hover:bg-gray-100 dark:hover:bg-dark-700 transition-all rounded-xl group relative">
                  <td className="py-3 px-4 first:rounded-l-xl last:rounded-r-xl">
                    <div className="flex items-center gap-3">
                      <img src={student.avatar} alt="" className="w-9 h-9 rounded-full bg-gray-200 dark:bg-dark-600" />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{student.name}</p>
                        <p className="text-xs text-gray-500 dark:text-dark-400">{student.rollNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 first:rounded-l-xl last:rounded-r-xl">
                     <span className="font-medium text-gray-700 dark:text-dark-200">{student.department}</span>
                  </td>
                  <td className="py-3 px-4 first:rounded-l-xl last:rounded-r-xl">
                    <div className="flex flex-col">
                      <span className="text-sm text-gray-700 dark:text-dark-200">{student.year}</span>
                      <span className="text-xs text-gray-500 dark:text-dark-400">{student.semester} - {student.section}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 first:rounded-l-xl last:rounded-r-xl font-medium text-gray-900 dark:text-white">{student.gpa}</td>
                  <td className="py-3 px-4 first:rounded-l-xl last:rounded-r-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-gray-200 dark:bg-dark-600 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${student.attendancePercentage > 75 ? 'bg-green-500' : 'bg-red-500'}`} 
                          style={{ width: `${student.attendancePercentage}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-700 dark:text-dark-200">{student.attendancePercentage}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 first:rounded-l-xl last:rounded-r-xl">
                     <Badge type={student.feeStatus === 'PAID' ? 'success' : student.feeStatus === 'OVERDUE' ? 'danger' : 'warning'}>
                       {student.feeStatus}
                     </Badge>
                  </td>
                  <td className="py-3 px-4 first:rounded-l-xl last:rounded-r-xl relative">
                    <button 
                        onClick={() => setActionMenuOpen(actionMenuOpen === student.id ? null : student.id)}
                        className="text-gray-400 dark:text-dark-400 hover:text-gray-900 dark:hover:text-white p-1 rounded hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    {actionMenuOpen === student.id && (
                        <div className="absolute right-10 top-2 w-32 bg-white dark:bg-dark-800 rounded-xl shadow-xl border border-gray-200 dark:border-dark-600 py-1 z-20">
                            <button className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-dark-200 hover:bg-gray-100 dark:hover:bg-dark-700 flex items-center gap-2">
                                <Edit2 className="w-3 h-3" /> Edit
                            </button>
                            <button 
                                onClick={() => handleDelete(student.id)}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-2"
                            >
                                <Trash2 className="w-3 h-3" /> Delete
                            </button>
                        </div>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500 dark:text-dark-400">No students found matching filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between mt-6 pt-4 border-t border-gray-200 dark:border-dark-700 gap-4">
          <p className="text-sm text-gray-500 dark:text-dark-400 text-center sm:text-left">
            Showing <span className="text-gray-900 dark:text-white font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="text-gray-900 dark:text-white font-medium">{Math.min(currentPage * itemsPerPage, filteredStudents.length)}</span> of <span className="text-gray-900 dark:text-white font-medium">{filteredStudents.length}</span> students
          </p>
          <div className="flex gap-2">
            <Button 
              variant="secondary" 
              className="!px-2" 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button 
              variant="secondary" 
              className="!px-2" 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
      
      {/* Add Student Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Student"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button onClick={handleAddStudent}>Add Student</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Full Name</label>
            <input 
              type="text" 
              className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="e.g. Rahul Verma"
              value={newStudent.name}
              onChange={e => setNewStudent({...newStudent, name: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Department</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={newStudent.department}
                  onChange={e => setNewStudent({...newStudent, department: e.target.value})}
                >
                  {APP_DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Year</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={newStudent.year}
                  onChange={e => setNewStudent({...newStudent, year: e.target.value})}
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
             </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

const FacultyPage = ({ teachers, setTeachers, showToast }: any) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTeacher, setNewTeacher] = useState({ name: '', department: 'CSE', designation: 'Assistant Professor' });
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);

  const filteredTeachers = teachers.filter((teacher: Teacher) => {
    const matchesSearch = teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          teacher.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = deptFilter === 'All' || teacher.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const handleAddTeacher = async () => {
      if(!newTeacher.name) return;
      const empId = `FAC${Math.floor(Math.random() * 9000) + 1000}`;
      const teacherId = `teach_${newTeacher.department.toLowerCase()}_${Date.now()}`;
      
      const { data, error } = await supabase.from('teachers').insert([{ 
          id: teacherId,
          name: newTeacher.name, 
          department: newTeacher.department, 
          designation: newTeacher.designation, 
          employee_id: empId, 
          classes: [] 
      }]).select();
      
      if (error) {
        showToast("Error: " + error.message, "error");
      } else {
        const t = data[0];
        setTeachers([{ 
            id: t.id, 
            name: t.name, 
            email: t.email, 
            role: 'teacher', 
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${t.id}`, 
            department: t.department, 
            employeeId: t.employee_id, 
            designation: t.designation, 
            subject: t.subject, 
            classes: [], 
            phone: t.phone 
        }, ...teachers]);
        setIsAddModalOpen(false); showToast("Faculty added!", "success"); setNewTeacher({ name: '', department: 'CSE', designation: 'Assistant Professor' });
      }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('teachers').delete().eq('id', id);
    if (error) showToast("Error deleting: " + error.message, "error");
    else { setTeachers(teachers.filter((t: Teacher) => t.id !== id)); showToast("Deleted.", "info"); setActionMenuOpen(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Faculty Directory</h2>
          <p className="text-gray-500 dark:text-dark-400">{teachers.length} active teaching staff</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}><Plus className="w-4 h-4" /> Add Faculty</Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-2">
        <div className="flex-1 relative max-w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-dark-400 w-5 h-5" />
          <input 
            type="text"
            placeholder="Search faculty name or ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-dark-700 border border-gray-200 dark:border-dark-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
           className="bg-gray-50 dark:bg-dark-700 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors w-full sm:w-auto"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
        >
          <option value="All">All Departments</option>
          {APP_DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredTeachers.map((teacher: Teacher) => (
          <Card key={teacher.id} className="flex flex-col items-center text-center hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-all group relative">
             <div className="absolute right-2 top-2">
                 <button onClick={() => setActionMenuOpen(actionMenuOpen === teacher.id ? null : teacher.id)} className="p-1 hover:bg-gray-200 dark:hover:bg-dark-600 rounded"><MoreVertical className="w-4 h-4 dark:text-white" /></button>
                 {actionMenuOpen === teacher.id && (<div className="absolute right-0 top-8 w-32 bg-white dark:bg-dark-800 shadow-xl border dark:border-dark-600 rounded-xl z-10"><button onClick={() => handleDelete(teacher.id)} className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 flex gap-2"><Trash2 className="w-4 h-4" /> Delete</button></div>)}
             </div>
            <div className="relative mb-4">
              <img src={teacher.avatar} alt={teacher.name} className="w-20 h-20 rounded-full bg-gray-200 dark:bg-dark-600 ring-4 ring-gray-100 dark:ring-dark-800" />
              <div className="absolute bottom-0 right-0 w-5 h-5 bg-green-500 border-2 border-white dark:border-dark-800 rounded-full"></div>
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{teacher.name}</h3>
            <p className="text-sm text-gray-700 dark:text-white font-medium">{teacher.designation}</p>
            <p className="text-xs text-primary-600 dark:text-primary-400 font-medium mb-1">{teacher.department}</p>
            <p className="text-xs text-gray-500 dark:text-dark-400">{teacher.employeeId}</p>
            
            <div className="w-full border-t border-gray-200 dark:border-dark-700 pt-4 mt-4">
              <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 dark:text-dark-400 mb-4">
                <div className="text-center">
                  <p className="font-semibold text-gray-900 dark:text-white text-base">{teacher.classes.length}</p>
                  <p>Classes</p>
                </div>
                <div className="text-center border-l border-gray-200 dark:border-dark-700">
                  <p className="font-semibold text-gray-900 dark:text-white text-base">4.8</p>
                  <p>Rating</p>
                </div>
              </div>
              <Button variant="secondary" className="w-full text-xs h-9">View Profile</Button>
            </div>
          </Card>
        ))}
      </div>

       {/* Add Faculty Modal */}
       <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Faculty"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button onClick={handleAddTeacher}>Add Faculty</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Full Name</label>
            <input 
              type="text" 
              className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="e.g. Dr. Priya S"
              value={newTeacher.name}
              onChange={e => setNewTeacher({...newTeacher, name: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Department</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={newTeacher.department}
                  onChange={e => setNewTeacher({...newTeacher, department: e.target.value})}
                >
                  {APP_DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Designation</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={newTeacher.designation}
                  onChange={e => setNewTeacher({...newTeacher, designation: e.target.value})}
                >
                  <option value="Assistant Professor">Assistant Professor</option>
                  <option value="Associate Professor">Associate Professor</option>
                  <option value="Professor">Professor</option>
                  <option value="HOD">HOD</option>
                </select>
             </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// --- DASHBOARD COMPONENTS ---

const AdminDashboard = ({ theme, students, teachers, fees, setActiveTab, showToast }: any) => {
  const [prediction, setPrediction] = useState<string | null>(null);
  const [loadingPrediction, setLoadingPrediction] = useState(false);

  const handlePredict = async () => {
    setLoadingPrediction(true);
    const sampleStudents = students.slice(0, 15);
    const result = await GeminiService.predictFeeDefaulters(sampleStudents);
    setPrediction(result);
    setLoadingPrediction(false);
  };

  // --- CHART DATA GENERATION (ROBUST MATCHING) ---
  const chartData = APP_DEPARTMENTS.map(dept => {
    const count = students.filter((s: Student) => {
      if (!s.department) return false;
      // Aggressive normalization: remove all spaces, lowercase
      const studentDept = s.department.toLowerCase().replace(/\s+/g, ''); 
      const targetDept = dept.toLowerCase().replace(/\s+/g, '');
      
      // Fallback: If student dept contains "ai", map it to "AI/ML"
      if (targetDept === 'ai/ml' && studentDept.includes('ai')) return true;

      return studentDept === targetDept;
    }).length;

    return {
      name: dept,
      students: count
    };
  });

  const totalFeeCollection = fees.filter((f: any) => f.status === 'PAID').reduce((acc: number, curr: any) => acc + curr.amount, 0);

  const axisColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
  const gridColor = theme === 'dark' ? '#292932' : '#e5e7eb';
  const tooltipBg = theme === 'dark' ? '#1c1c24' : '#ffffff';
  const tooltipBorder = theme === 'dark' ? '#292932' : '#e5e7eb';
  const tooltipText = theme === 'dark' ? '#fff' : '#111827';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Students" value={students.length} icon={Users} color="bg-primary-500" trend="Real DB Data" />
        <StatCard title="Total Faculty" value={teachers.length} icon={GraduationCap} color="bg-accent-teal" trend="Real DB Data" />
        <StatCard title="Fee Collection" value={formatINR(totalFeeCollection)} icon={DollarSign} color="bg-accent-green" trend="Real DB Data" />
        <StatCard title="Departments" value={APP_DEPARTMENTS.length} icon={Building2} color="bg-accent-orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
             <div className="flex items-center gap-2">
                 <h3 className="text-lg font-bold text-gray-900 dark:text-white">Department-wise Student Strength</h3>
                 <Badge type="neutral">{students.length} Total</Badge>
             </div>
             <select 
               className="bg-gray-50 dark:bg-dark-700 text-xs text-gray-700 dark:text-dark-200 border border-gray-200 dark:border-dark-600 rounded-lg px-2 py-1 focus:outline-none transition-colors"
               onChange={() => showToast("Chart data updated (Mock)", "info")}
             >
                <option>This Year</option>
                <option>Last Year</option>
             </select>
          </div>
          <div className="h-72">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                   <defs>
                      <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                         <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                   </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: axisColor, fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: axisColor, fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${tooltipBorder}`, borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    itemStyle={{ color: tooltipText }}
                    cursor={{ stroke: '#6366f1', strokeWidth: 2 }}
                  />
                  <Area type="monotone" dataKey="students" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorStudents)" />
                </AreaChart>
             </ResponsiveContainer>
          </div>
        </Card>

        <Card className="relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-32 bg-primary-600/5 dark:bg-primary-600/10 blur-3xl rounded-full pointer-events-none -mr-16 -mt-16"></div>
          <div className="flex items-center gap-2 mb-4 relative z-10">
            <div className="bg-primary-50 dark:bg-primary-500/20 p-2 rounded-lg text-primary-600 dark:text-primary-400">
               <BrainCircuit className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">AI Analysis</h3>
          </div>
          <p className="text-gray-500 dark:text-dark-400 text-sm mb-6 relative z-10">
            Analyze {students.length} student records to predict potential fee defaulters and academic risks using Gen-AI.
          </p>
          
          {prediction ? (
            <div className="bg-gray-50 dark:bg-dark-700/50 border border-gray-200 dark:border-dark-600 rounded-xl p-4 text-sm text-gray-700 dark:text-dark-200 max-h-60 overflow-y-auto mt-auto relative z-10 custom-scrollbar">
              <pre className="whitespace-pre-wrap font-sans">{prediction}</pre>
            </div>
          ) : (
             <Button 
                onClick={handlePredict} 
                disabled={loadingPrediction}
                variant="primary"
                className="w-full justify-center mt-auto relative z-10"
              >
               {loadingPrediction ? "Analyzing Data..." : "Run Risk Analysis"}
             </Button>
          )}
        </Card>
      </div>

      <Card>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recent Admissions</h3>
          <Button variant="ghost" className="text-xs h-8" onClick={() => setActiveTab('students')}>View All</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-y-2 whitespace-nowrap">
            <thead>
              <tr className="text-gray-500 dark:text-dark-400 text-sm">
                <th className="pb-3 font-medium px-2">Student</th>
                <th className="pb-3 font-medium px-2">Department</th>
                <th className="pb-3 font-medium px-2">Joining Date</th>
                <th className="pb-3 font-medium px-2">Fee Status</th>
              </tr>
            </thead>
            <tbody>
              {students.slice(0, 5).map((student: Student) => (
                <tr key={student.id} className="group">
                  <td className="py-3 px-2 rounded-l-lg group-hover:bg-gray-50 dark:group-hover:bg-dark-700/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <img src={student.avatar} alt="" className="w-8 h-8 rounded-full bg-gray-200 dark:bg-dark-600" />
                      <div>
                        <span className="font-medium text-gray-900 dark:text-dark-200 group-hover:text-primary-600 dark:group-hover:text-white block transition-colors">{student.name}</span>
                        <span className="text-xs text-gray-500 dark:text-dark-400">{student.rollNumber}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-gray-500 dark:text-dark-400 group-hover:bg-gray-50 dark:group-hover:bg-dark-700/50 transition-colors">{student.department}</td>
                  <td className="py-3 px-2 text-gray-500 dark:text-dark-400 group-hover:bg-gray-50 dark:group-hover:bg-dark-700/50 transition-colors">{formatDate(student.admissionDate)}</td>
                  <td className="py-3 px-2 rounded-r-lg group-hover:bg-gray-50 dark:group-hover:bg-dark-700/50 transition-colors">
                     <Badge type={student.feeStatus === 'PAID' ? 'success' : student.feeStatus === 'OVERDUE' ? 'danger' : 'warning'}>
                       {student.feeStatus}
                     </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

const TeacherDashboard = ({ showToast }: any) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const handleCreateAssignment = () => {
    setIsModalOpen(false);
    showToast("Assignment created and sent to students.", "success");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Welcome back, Dr. Faculty</h2>
        <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4" /> Create Assignment</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="My Classes" value="4" icon={Users} color="bg-primary-500" />
        <StatCard title="Assignments Pending" value="12" icon={FileText} color="bg-accent-orange" />
        <StatCard title="Today's Attendance" value="Marked" icon={CalendarIcon} color="bg-accent-green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
           <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Upcoming Classes</h3>
           <div className="space-y-4">
             {['10:00 AM - CSE-II-A (Data Structures)', '11:30 AM - CSE-III-B (OS)', '02:00 PM - CSE-IV-A (Project)'].map((cls, i) => (
               <div key={i} className="flex items-center p-3 bg-gray-50 dark:bg-dark-700/30 rounded-xl border border-gray-200 dark:border-dark-700 hover:border-primary-500/50 transition-colors">
                 <div className="w-1.5 h-12 bg-primary-600 dark:bg-primary-500 rounded-full mr-4 shadow-sm dark:shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                 <div>
                   <p className="font-medium text-gray-900 dark:text-white">{cls}</p>
                   <p className="text-sm text-gray-500 dark:text-dark-400">Room 302</p>
                 </div>
               </div>
             ))}
           </div>
        </Card>
        
        <Card>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Student Performance Alert</h3>
          <div className="space-y-3">
            {MOCK_STUDENTS.slice(0, 5).filter(s => s.gpa < 7.0).map(s => (
               <div key={s.id} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-500/5 rounded-xl border border-red-100 dark:border-red-500/10">
                 <div className="flex items-center gap-3">
                   <img src={s.avatar} className="w-8 h-8 rounded-full bg-gray-200 dark:bg-dark-700" alt={s.name} />
                   <div>
                     <p className="font-medium text-gray-900 dark:text-white">{s.name}</p>
                     <p className="text-xs text-red-600 dark:text-red-400">CGPA: {s.gpa} (Needs Attention)</p>
                   </div>
                 </div>
                 <Button variant="danger" className="text-xs px-3 py-1.5 h-auto" onClick={() => showToast(`Reminder sent to ${s.name}`, "info")}>Contact</Button>
               </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Create Assignment Modal */}
      <Modal 
         isOpen={isModalOpen}
         onClose={() => setIsModalOpen(false)}
         title="Create Assignment"
         footer={
            <>
                <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateAssignment}>Create & Send</Button>
            </>
         }
      >
         <div className="space-y-4">
             <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Class</label>
                <select className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option>CSE-II-A</option>
                    <option>CSE-III-B</option>
                </select>
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Title</label>
                <input type="text" className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="e.g. Data Structures Project 1" />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Due Date</label>
                <input type="date" className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500" />
             </div>
         </div>
      </Modal>
    </div>
  );
};

// --- Departments Page (NEWLY ADDED) ---

const DepartmentsPage = ({ students }: any) => {
    // --- ROBUST MATCHING FOR DEPARTMENTS PAGE ---
    const data = APP_DEPARTMENTS.map(d => {
        const count = students.filter((s:any) => {
           if(!s.department) return false;
           // Normalize both strings to lowercase and trim spaces
           const sDept = s.department.toLowerCase().replace(/\s+/g, '');
           const tDept = d.toLowerCase().replace(/\s+/g, '');
           
           // Fallback for AI matching
           if (tDept === 'ai/ml' && sDept.includes('ai')) return true;

           return sDept === tDept;
        }).length;
        
        return { name: d, count };
    });

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Departments</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.map((d: any) => (
                    <Card key={d.name} className="text-center hover:border-primary-500 transition-colors cursor-pointer group">
                        <div className="w-14 h-14 bg-primary-50 dark:bg-primary-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary-600 dark:text-primary-400 group-hover:scale-110 transition-transform">
                            <Building2 className="w-7 h-7" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{d.name}</h3>
                        <p className="text-gray-500 dark:text-dark-400 mt-2 font-medium">{d.count} Students</p>
                        <div className="mt-4 w-full bg-gray-100 dark:bg-dark-700 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-primary-500 h-full rounded-full" style={{ width: `${(d.count / Math.max(1, students.length)) * 100}%` }}></div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    )
}

const StudentDashboard = ({ students, fees, exams }: any) => {
  // --- ADDED NAVIGATION STATE ---
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!students || students.length === 0) return <div className="p-8 text-center dark:text-white">Loading Student Data...</div>;
  
  // Ensure index stays within bounds if data changes
  useEffect(() => {
    if (currentIndex >= students.length) setCurrentIndex(0);
  }, [students.length]);

  const student = students[currentIndex]; // Dynamic student based on index
  const myFees = fees ? fees.filter((f: any) => f.studentId === student.id) : [];
  const myExams = exams ? exams.filter((e: any) => e.studentId === student.id) : [];

  // Navigation Handlers
  const handlePrev = () => setCurrentIndex(prev => Math.max(0, prev - 1));
  const handleNext = () => setCurrentIndex(prev => Math.min(students.length - 1, prev + 1));

  return (
    <div className="space-y-6">
        <div className="bg-white dark:bg-dark-800 p-6 rounded-2xl border dark:border-dark-700 shadow-sm relative overflow-hidden transition-colors">
            {/* Added Navigation Controls */}
            <div className="flex justify-between items-center mb-4 border-b border-gray-100 dark:border-dark-700 pb-3">
                 <Button variant="secondary" onClick={handlePrev} disabled={currentIndex === 0} className="!px-3 !py-1 text-xs h-8">
                    <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                 </Button>
                 <span className="text-xs text-gray-500 dark:text-dark-400 font-medium">
                    Student {currentIndex + 1} of {students.length}
                 </span>
                 <Button variant="secondary" onClick={handleNext} disabled={currentIndex === students.length - 1} className="!px-3 !py-1 text-xs h-8">
                    Next <ChevronRight className="w-4 h-4 ml-1" />
                 </Button>
            </div>

            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 via-accent-pink to-accent-orange"></div>
                <img src={student.avatar} className="w-24 h-24 rounded-full border-4 border-gray-100 dark:border-dark-700 bg-gray-200 dark:bg-dark-600" alt={student.name} />
                <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{student.name}</h2>
                    <p className="text-gray-500 dark:text-dark-400 mt-1">Dept of {student.department} | {student.year} - {student.semester}</p>
                    <p className="text-xs text-primary-600 dark:text-primary-400 mt-1 font-mono">Roll No: {student.rollNumber}</p>
                    <div className="flex flex-wrap gap-3 mt-5 justify-center md:justify-start">
                        <Badge type="blue">CGPA: {student.gpa}</Badge>
                        <Badge type={student.attendancePercentage > 90 ? 'success' : 'warning'}>Attendance: {student.attendancePercentage}%</Badge>
                    </div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Recent Results</h3>
                {myExams.length > 0 ? (
                    <div className="space-y-3">
                        {myExams.map(exam => (
                            <div key={exam.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-dark-700/50 rounded-xl border border-gray-200 dark:border-dark-700">
                                <span className="font-medium text-gray-700 dark:text-dark-200">{exam.subject}</span>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm text-gray-500 dark:text-dark-400">{exam.marks}/{exam.totalMarks}</span>
                                    <span className="font-bold text-primary-600 dark:text-primary-400">{exam.grade}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 dark:text-dark-400 italic">No exams recorded yet.</p>
                )}
            </Card>
            <Card>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Fee Status</h3>
                {myFees.length > 0 ? (
                    myFees.map(fee => (
                     <div key={fee.id} className="flex justify-between items-center p-4 border border-gray-200 dark:border-dark-700 rounded-xl mb-2 bg-gray-50 dark:bg-dark-700/20">
                         <div>
                             <p className="font-medium text-gray-900 dark:text-white">{fee.title}</p>
                             <p className="text-sm text-gray-500 dark:text-dark-400">Due: {formatDate(fee.dueDate)}</p>
                         </div>
                         <div className="text-right">
                             <p className="font-bold text-gray-900 dark:text-white mb-1">{formatINR(fee.amount)}</p>
                             <Badge type={fee.status === 'PAID' ? 'success' : fee.status === 'OVERDUE' ? 'danger' : 'warning'}>{fee.status}</Badge>
                         </div>
                     </div>
                ))) : (
                    <p className="text-gray-500 dark:text-dark-400 italic">No fee records found.</p>
                )}
            </Card>
        </div>
    </div>
  )
}

// --- Layout & Navigation ---

const Sidebar = ({ role, activeTab, setActiveTab, isOpen, setIsOpen }: any) => {
  const items = NAV_ITEMS[role as UserRole] || [];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 bottom-0 z-50 w-72 bg-white dark:bg-dark-800 border-r border-gray-200 dark:border-dark-700 
        transform transition-all duration-300 ease-in-out flex flex-col shadow-2xl lg:shadow-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-8 flex items-center gap-3">
          <div className="bg-primary-600 p-2.5 rounded-xl shadow-lg shadow-primary-900/20 dark:shadow-primary-900/40">
             <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <span className="text-1xl font-bold text-gray-900 dark:text-white tracking-tight">CampusCore X</span>
        </div>

        <nav className="px-6 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setIsOpen(false); }}
              className={`
                w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-sm font-medium transition-all duration-200 group
                ${activeTab === item.id 
                  ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' 
                  : 'text-gray-500 dark:text-dark-400 hover:bg-gray-100 dark:hover:bg-dark-700 hover:text-gray-900 dark:hover:text-white'}
              `}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-white' : 'text-gray-400 dark:text-dark-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors'}`} />
              {item.label}
              {activeTab === item.id && <ChevronRight className="w-4 h-4 ml-auto text-white/50" />}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-gray-200 dark:border-dark-700">
           <div className="flex items-center gap-3 p-4 rounded-2xl bg-gray-50 dark:bg-dark-700/50 border border-gray-200 dark:border-dark-600">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-500 to-accent-pink p-[2px]">
                <div className="w-full h-full rounded-full bg-white dark:bg-dark-800 flex items-center justify-center">
                   <span className="text-primary-600 dark:text-primary-400 font-bold">{role[0]}</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                 <p className="text-sm font-bold text-gray-900 dark:text-white truncate">Demo {role === UserRole.TEACHER ? 'Faculty' : role}</p>
                 <p className="text-xs text-gray-500 dark:text-dark-400 truncate">View Mode</p>
              </div>
              <LogOut className="w-4 h-4 text-gray-400 dark:text-dark-400 hover:text-red-500 dark:hover:text-red-400 cursor-pointer transition-colors" />
           </div>
        </div>
      </aside>
    </>
  );
};

const App = () => {
  const [currentRole, setCurrentRole] = useState<UserRole>(UserRole.ADMIN);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  // Initialize with empty arrays instead of MOCK data
  const [students, setStudents] = useState<Student[]>([]); 
  const [teachers, setTeachers] = useState<Teacher[]>(MOCK_TEACHERS); // Keeping teachers mock for now
  const [fees, setFees] = useState(MOCK_FEES); // Keeping fees mock for now
  const [exams, setExams] = useState<any[]>([]);

  // Toast State
  const [toast, setToast] = useState<{message: string, type: string} | null>(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      setToast({ message, type });
  };

  // HANDLE LOGOUT FUNCTION (Fixed)
  const handleLogout = () => {
    setIsProfileOpen(false);
    showToast("Logged out successfully", "success");
    // In a real app, you would clear local storage tokens or redirect here
  };

  // New code to fetch data from Supabase
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        // 1. Students (Removed .order('admission_date') to prevent crash)
        const { data: sData, error: sError } = await supabase.from('students').select('*');
        
        if (sError) {
          console.error('Error fetching students:', sError);
        } else if (sData) {
          const formattedStudents = sData.map((s: any) => ({
            id: s.id,
            name: s.name,
            email: s.email || 'student@college.edu',
            role: 'student',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.id}`,
            department: s.department,
            year: s.year,
            semester: s.semester || 'Sem 1',
            section: s.section || 'A',
            rollNumber: s.roll_number,
            attendancePercentage: s.attendance_percentage,
            feeStatus: s.fee_status,
            gpa: s.gpa,
            admissionDate: s.admission_date || new Date().toISOString(), // Fallback if column missing
            parents: s.parents || { father: 'Parent', mother: 'Parent' }
          }));
          setStudents(formattedStudents);
        }

        // 2. Teachers
        const { data: tData } = await supabase.from('teachers').select('*');
        if (tData) {
            setTeachers(tData.map((t: any) => ({ 
                id: t.id, 
                name: t.name, 
                email: t.email, 
                role: 'teacher', 
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${t.id}`, 
                department: t.department, 
                employeeId: t.employee_id, 
                designation: t.designation, 
                subject: t.subject, 
                classes: t.classes || [], 
                phone: t.phone 
            })));
        }

        // 3. Fees
        const { data: fData } = await supabase.from('fees').select('*');
        if (fData) {
            setFees(fData.map((f: any) => ({ 
                id: f.id, 
                studentId: f.student_id, 
                title: f.title, 
                amount: f.amount, 
                dueDate: f.due_date, 
                status: f.status 
            })));
        }

        // 4. Exams
        const { data: eData } = await supabase.from('exams').select('*');
        if (eData) {
            setExams(eData.map((e: any) => ({ 
                id: e.id, 
                studentId: e.student_id, 
                subject: e.subject, 
                marks: e.marks, 
                totalMarks: e.total_marks, 
                grade: e.grade 
            })));
        }

      } catch (error) {
        console.error("Connection error:", error);
      }
    };

    fetchStudents();
  }, []);

  // Scroll to top on tab change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  const renderContent = () => {
    if (activeTab === 'dashboard') {
        switch (currentRole) {
            case UserRole.ADMIN: 
                return <AdminDashboard theme={theme} students={students} teachers={teachers} fees={fees} setActiveTab={setActiveTab} showToast={showToast} />;
            case UserRole.TEACHER: 
                return <TeacherDashboard showToast={showToast} />;
            case UserRole.STUDENT: return <StudentDashboard students={students} fees={fees} exams={exams} />;
            case UserRole.PARENT: return <StudentDashboard students={students} fees={fees} exams={exams} />; 
            default: return <AdminDashboard theme={theme} students={students} teachers={teachers} fees={fees} setActiveTab={setActiveTab} showToast={showToast} />;
        }
    }
    if (activeTab === 'students' && currentRole === UserRole.ADMIN) {
        return <StudentsPage students={students} setStudents={setStudents} showToast={showToast} />;
    }
    if (activeTab === 'teachers' && currentRole === UserRole.ADMIN) {
        return <FacultyPage teachers={teachers} setTeachers={setTeachers} showToast={showToast} />;
    }
    // ADDED DEPARTMENTS PAGE
    if (activeTab === 'departments') {
        return <DepartmentsPage students={students} />;
    }
    
    // Fallback for demo modules
    return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8">
            <div className="bg-white dark:bg-dark-800 p-6 rounded-full mb-6 border border-gray-200 dark:border-dark-700 animate-pulse">
                <Settings className="w-10 h-10 text-gray-400 dark:text-dark-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Module Under Construction</h3>
            <p className="text-gray-500 dark:text-dark-400 max-w-sm mt-3 leading-relaxed">
                This <span className="text-primary-600 dark:text-primary-400 font-medium">{activeTab}</span> module is part of the full version. 
                Check out the Dashboard and Directory pages for the full demo.
            </p>
        </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900 font-sans text-gray-900 dark:text-dark-200 transition-colors duration-300">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <Sidebar 
        role={currentRole} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <div className="lg:ml-72 min-h-screen flex flex-col transition-all duration-300">
        {/* Header */}
        <header className="sticky top-0 z-30 px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-gray-200 dark:border-dark-700/50 transition-colors duration-300">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg text-gray-600 dark:text-dark-200 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white capitalize tracking-tight transition-colors truncate max-w-[150px] sm:max-w-none">
               {activeTab === 'teachers' ? 'Faculty Directory' : activeTab.replace('-', ' ')}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-6">
             {/* Role Switcher for Desktop Demo */}
             <div className="hidden md:flex items-center bg-gray-100 dark:bg-dark-800 rounded-xl p-1.5 border border-gray-200 dark:border-dark-700 transition-colors">
                {Object.values(UserRole).map(role => (
                   <button
                     key={role}
                     onClick={() => { setCurrentRole(role); setActiveTab('dashboard'); }}
                     className={`
                       px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 uppercase tracking-wider
                       ${currentRole === role 
                         ? 'bg-white dark:bg-primary-600 text-primary-700 dark:text-white shadow-sm dark:shadow-md' 
                         : 'text-gray-500 dark:text-dark-400 hover:text-gray-900 dark:hover:text-white'}
                     `}
                   >
                     {role === UserRole.TEACHER ? 'Faculty' : role}
                   </button>
                ))}
             </div>

             {/* Mobile Role Switcher */}
             <div className="md:hidden">
               <select 
                 value={currentRole}
                 onChange={(e) => { setCurrentRole(e.target.value as UserRole); setActiveTab('dashboard'); }}
                 className="bg-gray-100 dark:bg-dark-800 border-none text-xs font-bold uppercase rounded-lg py-2 pl-2 pr-6 text-gray-700 dark:text-dark-200 focus:ring-0"
               >
                 {Object.values(UserRole).map(role => (
                   <option key={role} value={role}>{role === UserRole.TEACHER ? 'Faculty' : role}</option>
                 ))}
               </select>
             </div>

             <div className="flex items-center gap-2 sm:gap-3">
                <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
                
                {/* Notification Dropdown */}
                <div className="relative">
                    <button 
                        onClick={() => setIsNotifOpen(!isNotifOpen)}
                        className="hidden sm:block p-2.5 text-gray-500 dark:text-dark-400 hover:bg-gray-100 dark:hover:bg-dark-800 hover:text-gray-900 dark:hover:text-white rounded-xl relative transition-colors"
                    >
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-dark-900"></span>
                    </button>
                    {isNotifOpen && (
                        <>
                            <div className="fixed inset-0 z-30" onClick={() => setIsNotifOpen(false)}></div>
                            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-dark-800 rounded-xl shadow-xl border border-gray-200 dark:border-dark-700 z-40 overflow-hidden animate-slide-down">
                                <div className="p-4 border-b border-gray-200 dark:border-dark-700">
                                    <h3 className="font-bold text-gray-900 dark:text-white">Notifications</h3>
                                </div>
                                <div className="max-h-64 overflow-y-auto">
                                    {[1,2,3].map(i => (
                                        <div key={i} className="p-4 border-b border-gray-100 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-700/50">
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">New student registered</p>
                                            <p className="text-xs text-gray-500 dark:text-dark-400 mt-1">2 hours ago</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                    <div 
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                        className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-200 dark:bg-dark-700 border border-gray-300 dark:border-dark-600 flex items-center justify-center hover:border-primary-500 transition-colors cursor-pointer"
                    >
                        <User className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 dark:text-dark-200" />
                    </div>
                    {isProfileOpen && (
                        <>
                            <div className="fixed inset-0 z-30" onClick={() => setIsProfileOpen(false)}></div>
                            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-dark-800 rounded-xl shadow-xl border border-gray-200 dark:border-dark-700 z-40 overflow-hidden animate-slide-down">
                                <button className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-dark-200 hover:bg-gray-100 dark:hover:bg-dark-700">My Profile</button>
                                <button className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-dark-200 hover:bg-gray-100 dark:hover:bg-dark-700">Settings</button>
                                <div className="border-t border-gray-100 dark:border-dark-700 my-1"></div>
                                <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10">Logout</button>
                            </div>
                        </>
                    )}
                </div>
             </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 transition-colors duration-300 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
             {renderContent()}
          </div>
        </main>
      </div>

      <AIChatWidget />
    </div>
  );
};

export default App;