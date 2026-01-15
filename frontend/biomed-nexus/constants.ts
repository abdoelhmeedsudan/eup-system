import { ModuleCategory } from './types';
import { 
  Activity, 
  Brain, 
  Cpu, 
  Database, 
  FileText, 
  Heart, 
  Monitor, 
  ShieldCheck, 
  Wrench, 
  Layers
} from 'lucide-react';

export const APP_NAME = "BioMed Nexus";

// Helper to map string to actual component in the UI if needed, 
// strictly we pass strings in JSON and map in component
export const ICON_MAP: Record<string, any> = {
  Layers,
  Monitor,
  Brain,
  Cpu,
  Activity,
  ShieldCheck,
  Wrench,
  Heart,
  Database,
  FileText
};

export const MODULES: ModuleCategory[] = [
  {
    id: "1",
    title: "BioMed Nexus",
    subtitle: "The Comprehensive BME Learning Ecosystem",
    description: "A centralized hub for Biomedical Engineering education, linking students, simulators, and resources.",
    iconName: "Layers",
    colorClass: "bg-blue-600",
    items: [
      { title: "BioMed LMS – Advancing Biomedical Engineering", type: "portal" },
      { title: "BioMed LMS - Student Dashboard", type: "app" },
      { title: "BioEngage LMS static-version", type: "doc" },
      { title: "The Virtual Biomed Academy", type: "portal" },
      { title: "bme-lms", type: "app" },
      { title: "SUST-BME home page", type: "doc" },
      { title: "About Us BioMed LMS", type: "doc" },
      { title: "بوابة التدريب المتكاملة في الهندسة الطبية الحيوية (Integrated Training Portal in BME)", type: "portal" },
    ]
  },
  {
    id: "2",
    title: "RadSim Pro",
    subtitle: "Advanced Medical Imaging Simulator",
    description: "High-fidelity simulation tools for X-ray, CT, MRI, and other medical imaging modalities.",
    iconName: "Monitor",
    colorClass: "bg-indigo-600",
    items: [
      { title: "X-ray Virtual Lab", type: "sim" },
      { title: "CT Scanner Hardware Application Design", type: "app" },
      { title: "MRI simulation for LHe Sealed magnet Design", type: "sim" },
      { title: "Physics of Biomedical Image Modalities and Instrumentation", type: "doc" },
      { title: "Computed Tomography Physics and Instrumentation", type: "doc" },
      { title: "Modulation transfer Function in X-ray Medical Imaging", type: "sim" },
      { title: "Converting a conventional X-ray system film-based or C...", type: "doc" },
      { title: "Biomedical Device Simulators", type: "sim" },
      { title: "منصة التدريب الافتراضي لمعدات التصوير الطبي (Virtual Training Platform for Medical Imaging)", type: "portal" },
    ]
  },
  {
    id: "3",
    title: "NeuroScan AI",
    subtitle: "Diagnostic Intelligence & Image Processing Suite",
    description: "AI-driven analysis for brain tumor segmentation, reconstruction, and signal processing.",
    iconName: "Brain",
    colorClass: "bg-violet-600",
    items: [
      { title: "A Web-Based Platform for Brain Tumor Characterization", type: "app" },
      { title: "brain-tumor-segmentation-suite", type: "app" },
      { title: "brain-tumor-pipeline", type: "app" },
      { title: "AI-driven solutions designed to serve Biomedical Engineering", type: "doc" },
      { title: "Medical Image Enhancement", type: "app" },
      { title: "CT image acquisition and reconstruction", type: "sim" },
      { title: "Biomedical Signal and Image Processing Laboratory", type: "app" },
    ]
  },
  {
    id: "4",
    title: "CircuitMed",
    subtitle: "Medical Electronics & Embedded Systems Workbench",
    description: "Interactive labs for analog electronics, Arduino in biomedicine, and device circuit design.",
    iconName: "Cpu",
    colorClass: "bg-emerald-600",
    items: [
      { title: "Analog Electronic Interactive learning Platform", type: "portal" },
      { title: "Analog Electronic Simulations V 01 / V03", type: "sim" },
      { title: "DCAC Virtual Lab", type: "sim" },
      { title: "Interactive Virtual LMS Web App for Arduino in Biomedicine", type: "app" },
      { title: "Essential of Electronics and its application in Biomedical Dev...", type: "doc" },
      { title: "Basic Analog Electronic training Kit", type: "sim" },
      { title: "Electrical and Electronic Virtual lab", type: "sim" },
      { title: "Biomedical Electronics Diagrams and Figures", type: "doc" },
    ]
  },
  {
    id: "5",
    title: "SignalLab",
    subtitle: "Physiological Signal Analysis & Python Studio",
    description: "Tools for ECG, heart sound classification, and bio-signal modeling.",
    iconName: "Activity",
    colorClass: "bg-rose-600",
    items: [
      { title: "Bio-Signal Explorer v2.0", type: "app" },
      { title: "BioSignal Scope", type: "app" },
      { title: "ECG system", type: "sim" },
      { title: "Heart Sound Classification", type: "app" },
      { title: "Bioelectrical Signal Processing Framework (Python)", type: "app" },
      { title: "Biomedical Signal Modeling", type: "sim" },
      { title: "Biosignal Tool Box", type: "app" },
      { title: "The-system-of-ECG-signals-main", type: "doc" },
      { title: "Interactive Biomedical Virtual instrumentation Lab", type: "sim" },
    ]
  },
  {
    id: "6",
    title: "AssetGuard",
    subtitle: "Healthcare Technology Management (HTM) Simulator",
    description: "Systems for equipment tender management, accreditation, and crisis handling.",
    iconName: "ShieldCheck",
    colorClass: "bg-sky-600",
    items: [
      { title: "Tender Management System", type: "app" },
      { title: "Sudan Medical Equipment Marketplace SD - SMEM", type: "portal" },
      { title: "crisis-platform", type: "app" },
      { title: "Sudan Healthcare Facility Accreditation", type: "doc" },
      { title: "Medical Tender Management System", type: "app" },
      { title: "منصة الهندسة الاكلينيكية (Clinical Engineering Platform)", type: "portal" },
      { title: "البوابة السودانية للمعدات الطبية (Sudanese Medical Equipment Portal)", type: "portal" },
    ]
  },
  {
    id: "7",
    title: "MaintMaster",
    subtitle: "Virtual Equipment Repair & QA Center",
    description: "Virtual workshops for troubleshooting, QA, and maintenance tracking.",
    iconName: "Wrench",
    colorClass: "bg-orange-600",
    items: [
      { title: "hemodialysis-maintenance-tracker", type: "app" },
      { title: "Bio-Med MaintSys - نظام إدارة صيانة الأجهزة الطبية", type: "app" },
      { title: "Quality Control and Performance Measurements for Medical Im...", type: "doc" },
      { title: "Relevant tools to troubleshoot general imaging system issues", type: "sim" },
      { title: "مركز التدريب الافتراضي لصيانة الاجهزة الطبية (Virtual Training Center for Medical Equipment Maintenance)", type: "portal" },
      { title: "دليل التجارب المعملية - الأجهزة 1 (Laboratory Experiments Guide - Devices 1)", type: "doc" },
    ]
  },
  {
    id: "8",
    title: "BioMechanix 3D",
    subtitle: "Engineering-Centric Anatomy & Physiology",
    description: "3D visualization of human anatomy and physics of the human body.",
    iconName: "Heart",
    colorClass: "bg-red-500",
    items: [
      { title: "Transform Anatomy Learning into 3D", type: "sim" },
      { title: "Human Muscular System - Biomedical Engineering", type: "sim" },
      { title: "Introduction to Physics on Human Body", type: "doc" },
      { title: "Interactive Anatomy", type: "sim" },
      { title: "BME_anatomy_education", type: "doc" },
      { title: "التشريح ووظائف الأعضاء في الهندسة الطبية الحيوية (Anatomy and Physiology in BME)", type: "doc" },
    ]
  },
  {
    id: "9",
    title: "MedLibrary",
    subtitle: "Interactive Digital Archive & Tech Explorer",
    description: "Digital archives for medical technology, books, and pediatric learning modules.",
    iconName: "Database",
    colorClass: "bg-teal-600",
    items: [
      { title: "Medical Technology Explorer", type: "app" },
      { title: "الكتاب الأكاديمي الشامل للهندسة الطبية الحيوية (Comprehensive Academic Book for BME)", type: "doc" },
      { title: "منصة الكتب الطبية - المكتبة (Medical Books Platform - Library)", type: "portal" },
      { title: "Interactive letter learning for kids (Pediatric/Language Module)", type: "app" },
    ]
  }
];
