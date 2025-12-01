import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Student } from '../types';

// Initialize Gemini
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const getGeminiResponse = async (prompt: string, modelName: string = 'gemini-2.5-flash'): Promise<string> => {
  if (!apiKey) return "API Key missing. Please configure process.env.API_KEY.";
  
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });
    return response.text || "No response generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm having trouble connecting to the AI brain right now.";
  }
};

export const analyzeStudentPerformance = async (student: Student): Promise<string> => {
  if (!apiKey) return "AI Analysis requires API Key.";

  const prompt = `
    Analyze the following student profile for an Indian College CRM:
    Name: ${student.name}
    Dept: ${student.department}
    Year/Sem: ${student.year}, ${student.semester}
    CGPA: ${student.gpa}
    Attendance: ${student.attendancePercentage}%
    Fee Status: ${student.feeStatus}

    Provide a concise, 3-bullet point summary of their risk factors and strengths. 
    Use a professional academic tone suitable for Indian academic context.
  `;
  
  return getGeminiResponse(prompt);
};

export const generateReportCardComment = async (student: Student, exams: any[]): Promise<string> => {
    if (!apiKey) return "AI Comments require API Key.";

    const prompt = `
        Write a short, encouraging 2-sentence faculty comment for a semester report card.
        Student: ${student.name}
        CGPA: ${student.gpa}
        Attendance: ${student.attendancePercentage}%
        
        If CGPA is high (>8.0), praise academic excellence.
        If attendance is low (<75%), strictly but politely suggest improvement as per university norms.
    `;
    return getGeminiResponse(prompt);
}

export const predictFeeDefaulters = async (students: Student[]): Promise<string> => {
    if (!apiKey) return "Prediction requires API Key.";

    const dataSummary = students.map(s => `${s.name} (${s.rollNumber}): Status=${s.feeStatus}, CGPA=${s.gpa}, Att=${s.attendancePercentage}%`).join('\n');
    
    const prompt = `
        Based on this dummy data, predict which students are at high risk of dropping out or defaulting on semester fees.
        Context: Indian Engineering College.
        Correlation: Low attendance (<75%) + Pending fees = High Risk.
        
        Data:
        ${dataSummary}

        Return a JSON-like list of names and risk level (High/Medium/Low) with a brief reason.
    `;

    return getGeminiResponse(prompt, 'gemini-2.5-flash');
}