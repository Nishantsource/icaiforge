"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, CheckCircle2, Sparkles, Download, BookOpen,
  Loader2, ShieldCheck, Lock, Phone, Crown, LogOut, CreditCard,
  History, BrainCircuit, FolderOpen, X, Eye, EyeOff, Trash2, Clock
} from "lucide-react";
import { jsPDF } from "jspdf";
import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA9z6MAVJFu-pDw2SANBwaDmXLRFOx6GMA",
  authDomain: "icai-1a6b1.firebaseapp.com",
  projectId: "icai-1a6b1",
  storageBucket: "icai-1a6b1.firebasestorage.app",
  messagingSenderId: "178484119949",
  appId: "1:178484119949:web:1199864eb6c7c8b411d5c4",
  measurementId: "G-GHXYTM5SD2"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

const ADMIN_EMAILS = ["nishantkumar35830@gmail.com"];
const MAX_FREE_TOPICS = 2;

const ICAI_SYLLABUS: Record<string, Record<string, string[]>> = {
  "CA Foundation": {
    "Paper 1: Accounting": ["Accounting Process", "Bank Reconciliation Statement", "Inventories", "Depreciation and Amortisation", "Bills of Exchange", "Final Accounts of Sole Proprietors", "Partnership Accounts", "Company Accounts"],
    "Paper 2: Business Laws": ["Indian Regulatory Framework", "The Indian Contract Act, 1872", "The Sale of Goods Act, 1930", "The Indian Partnership Act, 1932", "The Limited Liability Partnership Act, 2008", "The Companies Act, 2013"],
    "Paper 3: Quantitative Aptitude": ["Ratio and Proportion, Indices, Logarithms", "Equations", "Time Value of Money", "Permutations and Combinations", "Sequence and Series", "Statistical Description of Data", "Measures of Central Tendency and Dispersion", "Probability", "Theoretical Distributions"],
    "Paper 4: Business Economics": ["Nature and Scope of Business Economics", "Theory of Demand and Supply", "Theory of Production and Cost", "Price Determination in Different Markets", "Business Cycles", "Determination of National Income", "Public Finance", "Money Market", "International Trade"],
  },
  "CA Intermediate": {
    "Paper 1: Advanced Accounting": ["Accounting Standards (AS)", "Framework for Preparation and Presentation of Financial Statements", "Internal Reconstruction", "Amalgamation of Companies", "Consolidated Financial Statements", "Cash Flow Statements", "Buy Back of Securities", "Branch Accounting"],
    "Paper 2: Corporate and Other Laws": ["Preliminary & Incorporation of Company", "Prospectus and Allotment of Securities", "Share Capital and Debentures", "Acceptance of Deposits", "Registration of Charges", "Management and Administration", "Declaration and Payment of Dividend", "Accounts of Companies", "Audit and Auditors", "The General Clauses Act, 1897", "Interpretation of Statutes", "FEMA, 1999"],
    "Paper 3: Taxation (DT & IDT)": ["Basic Concepts & Residential Status", "Salaries", "Income from House Property", "Profits and Gains of Business or Profession (PGBP)", "Capital Gains", "Income from Other Sources", "Clubbing & Set Off of Losses", "Deductions from Gross Total Income", "GST Supply & Charge", "Input Tax Credit (ITC)", "Time, Place & Value of Supply", "Registration & Tax Invoice"],
    "Paper 4: Cost and Management Accounting": ["Material Cost", "Employee Cost and Direct Expenses", "Overheads: Absorption Costing Method", "Activity Based Costing (ABC)", "Cost Sheet", "Unit & Batch Costing", "Job & Contract Costing", "Process & Operation Costing", "Joint Products and By Products", "Service Costing", "Standard Costing", "Marginal Costing", "Budget and Budgetary Control"],
    "Paper 5: Auditing and Ethics": ["Nature, Objective and Scope of Audit", "Audit Strategy, Audit Planning and Audit Programme", "Risk Assessment and Internal Control", "Audit Evidence", "Audit of Items of Financial Statements", "Audit Documentation", "Completion and Review", "Audit Report", "Special Features of Audit of Different Types of Entities", "Audit of Banks", "Ethics and Terms of Audit Engagements"],
    "Paper 6: Financial Management & Strategic Management": ["Scope and Objectives of Financial Management", "Types of Financing", "Financial Analysis and Planning – Ratio Analysis", "Cost of Capital", "Financing Decisions – Capital Structure", "Financing Decisions – Leverages", "Investment Decisions (Capital Budgeting)", "Dividend Decisions", "Management of Working Capital", "Strategic Analysis: External & Internal Environment", "Strategic Choices & Implementation"],
  },
  "CA Final": {
    "Paper 1: Financial Reporting": ["Ind AS on Presentation of Items of Financial Statements", "Ind AS 115 Revenue from Contracts with Customers", "Ind AS 116 Leases", "Ind AS 109 Financial Instruments", "Ind AS 103 Business Combinations", "Ind AS 110 Consolidated Financial Statements", "Ind AS 36 Impairment of Assets", "Ind AS 19 Employee Benefits"],
    "Paper 2: Advanced Financial Management (AFM)": ["Financial Policy and Corporate Strategy", "Risk Management", "Advanced Capital Budgeting Decisions", "Security Analysis & Valuation", "Portfolio Management", "Securitization", "Mutual Funds", "Derivatives Analysis and Valuation", "Foreign Exchange Exposure and Risk Management", "International Financial Management", "Interest Rate Risk Management", "Mergers, Acquisitions and Corporate Restructuring"],
    "Paper 3: Advanced Auditing, Assurance and Professional Ethics": ["Quality Control (SQC 1, SA 220)", "General Auditing Principles and Auditors Responsibilities", "Audit Planning, Strategy and Execution", "Materiality, Risk Assessment and Internal Control", "Audit Evidence & Related Parties", "Completion and Review", "Reporting (SA 700, 701, 705, 706)", "Specialised Areas & Audit of Banks/NBFCs", "Group Audits", "Due Diligence, Investigation and Forensic Accounting", "Professional Ethics & Liabilities of Auditors"],
    "Paper 4: Direct Tax Laws & International Taxation": ["Profits and Gains of Business or Profession (PGBP)", "Capital Gains & Assessment of Various Entities", "Charitable & Religious Trusts", "TDS, TCS and Advance Tax", "Assessment Procedure & Appeals", "Transfer Pricing", "Non-Resident Taxation", "Double Taxation Relief (DTAA)"],
    "Paper 5: Indirect Tax Laws (GST & Customs)": ["Supply under GST & Charge of GST", "Place of Supply", "Time and Value of Supply", "Input Tax Credit (ITC)", "Registration, Tax Invoice & Returns", "Refunds & Demands and Recovery", "Offences, Penalties & Appeals", "Customs Duty Valuation & Baggage"],
  },
};

interface SavedBankItem {
  id: string;
  createdAt: string;
  level: string;
  subject: string;
  topic: string;
  mode: "PYQ" | "REVISION";
  downloaded: boolean;
  data: any;
}

export default function Home() {
  const [user, setUser] = useState<{
    name: string;
    email: string;
    phone: string;
    downloadedTopicIds: string[];
    isPro: boolean;
    isAdmin?: boolean;
  } | null>(null);

  const [phoneInput, setPhoneInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [clientIp, setClientIp] = useState("unknown");

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [savedLibrary, setSavedLibrary] = useState<SavedBankItem[]>([]);

  const [level, setLevel] = useState("CA Intermediate");
  const [subject, setSubject] = useState("Paper 6: Financial Management & Strategic Management");
  const [topic, setTopic] = useState("");
  const [mode, setMode] = useState<"PYQ" | "REVISION">("REVISION");
  const [count, setCount] = useState("15");
  const [loading, setLoading] = useState(false);
  const [stepText, setStepText] = useState("");
  const [activeBank, setActiveBank] = useState<SavedBankItem | null>(null);
  const [previewTab, setPreviewTab] = useState<"QUESTIONS" | "SOLUTIONS">("QUESTIONS");
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.removeItem("icaiforge_user");

    fetch("https://api.ipify.org?format=json")
      .then((res) => res.json())
      .then((data) => setClientIp(data.ip.replace(/\./g, "_")))
      .catch(() => setClientIp("unknown_ip"));

    const sessionUser = sessionStorage.getItem("icaiforge_session_user");
    if (sessionUser) {
      setUser(JSON.parse(sessionUser));
      const libraryStr = sessionStorage.getItem("icaiforge_session_library");
      if (libraryStr) {
        const parsed: SavedBankItem[] = JSON.parse(libraryStr);
        setSavedLibrary(parsed);
        if (parsed.length > 0) setActiveBank(parsed[0]);
      }
    }
  }, []);

  const handleLevelChange = (newLevel: string) => {
    setLevel(newLevel);
    const firstSubject = Object.keys(ICAI_SYLLABUS[newLevel])[0];
    setSubject(firstSubject);
    setTopic("");
  };

  const handleGoogleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phoneInput.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length < 10) {
      setAuthError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setAuthError("");
    setLoggingIn(true);

    try {
      const res = await signInWithPopup(auth, googleProvider);
      const gUser = res.user;
      const email = (gUser.email || "").toLowerCase();
      const isAdmin = ADMIN_EMAILS.includes(email);

      let downloadedIds: string[] = JSON.parse(localStorage.getItem("icaiforge_device_downloads") || "[]");
      let isProUser = isAdmin;

      if (!isAdmin) {
        try {
          const ipSnap = await getDoc(doc(db, "claimed_ips", clientIp));
          const phoneSnap = await getDoc(doc(db, "claimed_phones", cleanPhone));
          const userSnap = await getDoc(doc(db, "users", email));

          if (userSnap.exists() && userSnap.data().isPro) {
            isProUser = true;
          }

          const ipCount = ipSnap.exists() ? (ipSnap.data().downloadCount || 0) : 0;
          const phoneCount = phoneSnap.exists() ? (phoneSnap.data().downloadCount || 0) : 0;
          const userCount = userSnap.exists() ? (userSnap.data().downloadCount || 0) : 0;
          const maxUsed = Math.max(downloadedIds.length, ipCount, phoneCount, userCount);

          if (maxUsed >= MAX_FREE_TOPICS && downloadedIds.length < MAX_FREE_TOPICS) {
            downloadedIds = Array.from({ length: maxUsed }, (_, idx) => `locked_${idx}`);
          }
        } catch (dbErr) {
          console.log("Firestore check fallback:", dbErr);
        }
      }

      const newUser = {
        name: gUser.displayName || "CA Aspirant",
        email,
        phone: cleanPhone,
        downloadedTopicIds: downloadedIds,
        isPro: isProUser,
        isAdmin,
      };
      sessionStorage.setItem("icaiforge_session_user", JSON.stringify(newUser));
      setUser(newUser);
    } catch (err: any) {
      setAuthError(err.message || "Google Sign-In failed. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("icaiforge_session_user");
    sessionStorage.removeItem("icaiforge_session_library");
    setUser(null);
    setSavedLibrary([]);
    setActiveBank(null);
  };

  const handleUnlockPro = async () => {
    if (!user) return;
    const upgradedUser = { ...user, isPro: true };
    sessionStorage.setItem("icaiforge_session_user", JSON.stringify(upgradedUser));
    setUser(upgradedUser);
    setShowUpgradeModal(false);

    try {
      await setDoc(doc(db, "users", user.email), { isPro: true, phone: user.phone }, { merge: true });
    } catch (e) {}
  };

  const freeDownloadsRemaining = user
    ? user.isPro || user.isAdmin
      ? 999
      : Math.max(0, MAX_FREE_TOPICS - user.downloadedTopicIds.length)
    : 0;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!user.isPro && !user.isAdmin && freeDownloadsRemaining <= 0) {
      setShowUpgradeModal(true);
      return;
    }

    setLoading(true);
    setError("");

    const steps =
      mode === "PYQ"
        ? [
            `Scanning Last 7 Years ICAI Exam, RTP & MTP Papers for ${topic}...`,
            "Structuring Official Marks Weightage & Case Adjustments...",
            "Compiling ICAI Suggested Answers & Working Notes PDFs...",
          ]
        : [
            `Creating Fresh Unseen ICAI-Pattern Questions for ${topic}...`,
            "Applying Examiner Adjustments & Practical Case Figures...",
            "Compiling Step-by-Step Solutions & Working Notes PDFs...",
          ];

    let i = 0;
    setStepText(steps[0]);
    const interval = setInterval(() => {
      i = (i + 1) % steps.length;
      setStepText(steps[i]);
    }, 3500);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level, subject, topic, count, mode, email: user.email }),
      });

      const json = await res.json();
      clearInterval(interval);

      if (!json.success) {
        setError(json.error || "Something went wrong. Please try again.");
      } else {
        const newItem: SavedBankItem = {
          id: Date.now().toString(),
          createdAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
          level,
          subject,
          topic,
          mode,
          downloaded: false,
          data: json.data,
        };

        const updatedLibrary = [newItem, ...savedLibrary];
        setSavedLibrary(updatedLibrary);
        setActiveBank(newItem);
        setPreviewTab("QUESTIONS");
        setRevealedAnswers({});
        sessionStorage.setItem("icaiforge_session_library", JSON.stringify(updatedLibrary));
      }
    } catch (err) {
      clearInterval(interval);
      setError("Server connection failed. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadClick = async (bankItem: SavedBankItem, type: "Questions" | "Solutions") => {
    if (!user || !bankItem) return;

    const alreadyUnlockedThisTopic = user.downloadedTopicIds.includes(bankItem.id);

    if (!user.isPro && !user.isAdmin && !alreadyUnlockedThisTopic && user.downloadedTopicIds.length >= MAX_FREE_TOPICS) {
      setShowUpgradeModal(true);
      return;
    }

    if (!user.isPro && !user.isAdmin && !alreadyUnlockedThisTopic) {
      const updatedIds = [...user.downloadedTopicIds, bankItem.id];
      const updatedUser = { ...user, downloadedTopicIds: updatedIds };
      setUser(updatedUser);
      sessionStorage.setItem("icaiforge_session_user", JSON.stringify(updatedUser));
      localStorage.setItem("icaiforge_device_downloads", JSON.stringify(updatedIds));

      const updatedLib = savedLibrary.map((it) => (it.id === bankItem.id ? { ...it, downloaded: true } : it));
      setSavedLibrary(updatedLib);
      sessionStorage.setItem("icaiforge_session_library", JSON.stringify(updatedLib));

      try {
        const newCount = updatedIds.length;
        await setDoc(doc(db, "claimed_ips", clientIp), { email: user.email, phone: user.phone, downloadCount: newCount, updatedAt: Date.now() }, { merge: true });
        await setDoc(doc(db, "claimed_phones", user.phone), { email: user.email, ip: clientIp, downloadCount: newCount, updatedAt: Date.now() }, { merge: true });
        await setDoc(doc(db, "users", user.email), { downloadCount: newCount, phone: user.phone, ip: clientIp }, { merge: true });
      } catch (dbErr) {}
    }

    generateAndSavePDF(bankItem, type);
  };

  const generateAndSavePDF = (bankItem: SavedBankItem, type: "Questions" | "Solutions") => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let y = 20;

    const modeTitle = bankItem.mode === "PYQ" ? "LAST 7 YEARS ICAI PYQ + RTP/MTP" : "ICAI EXAM-STANDARD REVISION BANK";

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 38, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(`ICAI ${bankItem.level.toUpperCase()} — ${type.toUpperCase()}`, 14, 14);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(56, 189, 248);
    doc.text(`${modeTitle} | ${bankItem.subject}`, 14, 22);

    doc.setTextColor(203, 213, 225);
    doc.text(`Chapter: ${bankItem.topic} | Licensed to: ${user?.name} (${user?.phone})`, 14, 30);

    y = 48;

    if (type === "Questions") {
      bankItem.data.questions.forEach((q: any) => {
        const lines = doc.splitTextToSize(q.questionText, pageWidth - 28);
        const blockHeight = lines.length * 5 + 18;

        if (y + blockHeight > pageHeight - 20) {
          doc.addPage();
          y = 20;
        }

        doc.setFillColor(241, 245, 249);
        doc.rect(14, y - 5, pageWidth - 28, 8, "F");
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(15, 23, 42);
        doc.text(`Q${q.qNo}. [${q.source}]`, 16, y);
        doc.setTextColor(37, 99, 235);
        doc.text(`(${q.marks})`, pageWidth - 34, y);
        y += 8;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        doc.text(lines, 14, y);
        y += lines.length * 5 + 10;
      });
    } else {
      bankItem.data.solutions.forEach((s: any) => {
        const provText = s.provisionOrFormula ? `Applicable Provision / Formula: ${s.provisionOrFormula}` : "";
        const provLines = provText ? doc.splitTextToSize(provText, pageWidth - 32) : [];
        const workLines = doc.splitTextToSize(`Step-by-Step Working Notes:\n${s.workingNotes}`, pageWidth - 32);
        const ansLines = doc.splitTextToSize(`Final Answer / Conclusion: ${s.finalAnswer}`, pageWidth - 32);
        const totalHeight = (provLines.length + workLines.length + ansLines.length) * 5 + 24;

        if (y + totalHeight > pageHeight - 20) {
          doc.addPage();
          y = 20;
        }

        doc.setFillColor(236, 253, 245);
        doc.rect(14, y - 5, pageWidth - 28, 8, "F");
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(5, 150, 105);
        doc.text(`Suggested ICAI Answer to Q${s.qNo}`, 16, y);
        y += 8;

        if (provLines.length > 0) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9.5);
          doc.setTextColor(30, 58, 138);
          doc.text(provLines, 16, y);
          y += provLines.length * 5 + 3;
        }

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(30, 41, 59);
        doc.text(workLines, 16, y);
        y += workLines.length * 5 + 4;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text(ansLines, 16, y);
        y += ansLines.length * 5 + 12;
      });
    }

    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setDrawColor(226, 232, 240);
      doc.line(14, pageHeight - 14, pageWidth - 14, pageHeight - 14);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(`ICAIForge AI • Personal Copy of ${user?.name} (${user?.email})`, 14, pageHeight - 8);
      doc.text(`Page ${p} of ${totalPages}`, pageWidth - 32, pageHeight - 8);
    }

    doc.save(`${bankItem.topic.replace(/\s+/g, "_")}_${bankItem.mode}_${type}.pdf`);
  };

  const deleteHistoryItem = (id: string) => {
    const filtered = savedLibrary.filter((item) => item.id !== id);
    setSavedLibrary(filtered);
    sessionStorage.setItem("icaiforge_session_library", JSON.stringify(filtered));
    if (activeBank?.id === id) {
      setActiveBank(filtered.length > 0 ? filtered[0] : null);
    }
  };

  const availableSubjects = Object.keys(ICAI_SYLLABUS[level] || {});
  const availableTopics = ICAI_SYLLABUS[level]?.[subject] || [];

  return (
    <div className="min-h-screen bg-[#09090B] text-white selection:bg-blue-500 selection:text-white overflow-x-hidden relative">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/15 rounded-full blur-[130px] pointer-events-none" />

      {/* NAVBAR */}
      <nav className="max-w-6xl mx-auto px-6 py-5 flex justify-between items-center border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-xl shadow-lg shadow-blue-500/20">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            ICAI<span className="text-blue-500">Forge</span> AI
          </span>
        </div>

        {user ? (
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="px-3.5 py-1.5 rounded-full bg-blue-600/20 border border-blue-500/40 text-blue-300 hover:bg-blue-600/30 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>My PDFs ({savedLibrary.length})</span>
            </button>

            <div className="hidden sm:flex px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium items-center gap-2">
              {user.isAdmin ? (
                <span className="text-amber-400 flex items-center gap-1 font-bold">
                  <Crown className="w-3.5 h-3.5" /> ADMIN VIP
                </span>
              ) : user.isPro ? (
                <span className="text-amber-400 flex items-center gap-1 font-bold">
                  <Crown className="w-3.5 h-3.5" /> PRO LIFETIME
                </span>
              ) : (
                <span className={freeDownloadsRemaining > 0 ? "text-emerald-400" : "text-red-400"}>
                  Free Downloads: <b>{freeDownloadsRemaining}/{MAX_FREE_TOPICS} Topics</b>
                </span>
              )}
            </div>

            {!user.isPro && !user.isAdmin && (
              <button
                onClick={() => setShowUpgradeModal(true)}
                className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold text-xs cursor-pointer hover:opacity-90"
              >
                Unlock ₹49
              </button>
            )}

            <button onClick={handleLogout} title="Logout" className="p-2 text-gray-400 hover:text-white cursor-pointer">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-emerald-400">
            <ShieldCheck className="w-4 h-4" /> ICAI Exam Standard Engine
          </div>
        )}
      </nav>

      {/* MAIN CONTENT */}
      <main className="max-w-4xl mx-auto px-6 pt-10 pb-24">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Every Click Generates Fresh Unseen ICAI Exam Questions
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-3">
            Crack CA Exams with <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">AI Question Banks</span>
          </h1>
          <p className="text-gray-400 text-sm sm:text-base max-w-2xl mx-auto">
            Generate your chapter question bank, preview sample problems, and download separate printable PDFs for <b>Questions</b> and <b>Step-by-Step Solutions</b>.
          </p>
        </div>

        {!user ? (
          <div className="max-w-md mx-auto bg-zinc-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-3 text-blue-400">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold">Aspirant Verified Login</h2>
              <p className="text-xs text-gray-400 mt-1">
                Enter your mobile number and sign in with Google to unlock <b>2 Free Topics</b> (Question Bank + Answer Key PDFs).
              </p>
            </div>

            <form onSubmit={handleGoogleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">WhatsApp / Mobile Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5" />
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full bg-black/60 border border-white/15 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {authError && <p className="text-xs text-red-400 text-center">{authError}</p>}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3.5 mt-2 rounded-xl font-bold text-sm bg-white text-black hover:bg-gray-100 transition flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50 shadow-lg"
              >
                {loggingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                      <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.26 0-6.02-2.2-7-5.16H1.01v3.14C3.05 21.2 7.24 24 12 24Z" />
                      <path fill="#FBBC05" d="M5 14.01c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.15H1.01C.37 7.43 0 8.87 0 10.39s.37 2.96 1.01 4.24l3.99-3.12Z" />
                      <path fill="#EA4335" d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.8 1.01 6.85l3.99 3.14c.98-2.96 3.74-5.24 7-5.24Z" />
                    </svg>
                    Continue with Google
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-zinc-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/10">
              <p className="text-sm text-gray-300">
                Welcome, <span className="font-bold text-white">{user.name}</span>
              </p>
              <span className="text-xs text-blue-400 font-medium">ICAI New Scheme 2026</span>
            </div>

            <form onSubmit={handleGenerate} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2.5">1. Choose Question Bank Type</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setMode("PYQ")}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-start gap-3 ${
                      mode === "PYQ"
                        ? "bg-blue-600/20 border-blue-500 shadow-lg shadow-blue-500/10"
                        : "bg-black/40 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <History className={`w-6 h-6 mt-0.5 ${mode === "PYQ" ? "text-blue-400" : "text-gray-400"}`} />
                    <div>
                      <p className="font-bold text-sm text-white">ICAI Past 7 Yrs PYQs + RTP/MTP</p>
                      <p className="text-xs text-gray-400 mt-0.5">Authentic questions from past exams, RTPs & MTPs</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode("REVISION")}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-start gap-3 ${
                      mode === "REVISION"
                        ? "bg-emerald-600/20 border-emerald-500 shadow-lg shadow-emerald-500/10"
                        : "bg-black/40 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <BrainCircuit className={`w-6 h-6 mt-0.5 ${mode === "REVISION" ? "text-emerald-400" : "text-gray-400"}`} />
                    <div>
                      <p className="font-bold text-sm text-white">AI ICAI-Pattern Revision Bank</p>
                      <p className="text-xs text-gray-400 mt-0.5">Fresh unseen practical & case-based exam questions</p>
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">2. Select CA Level</label>
                  <select
                    value={level}
                    onChange={(e) => handleLevelChange(e.target.value)}
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-blue-500 transition"
                  >
                    {Object.keys(ICAI_SYLLABUS).map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">3. Select Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      setTopic("");
                    }}
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-blue-500 transition"
                  >
                    {availableSubjects.map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    4. Topic / Chapter <span className="text-xs text-blue-400">(Type or select from list)</span>
                  </label>
                  <input
                    type="text"
                    list="icai-topics-list"
                    required
                    placeholder="Enter topic name (e.g., Cost of Capital, Standard Costing)..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                  />
                  <datalist id="icai-topics-list">
                    {availableTopics.map((t) => (
                      <option key={t} value={t} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">5. Question Count</label>
                  <select
                    value={count}
                    onChange={(e) => setCount(e.target.value)}
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-blue-500 transition"
                  >
                    <option value="15">15 Full-Length Questions</option>
                    <option value="25">25 Full-Length Questions</option>
                    <option value="40">40 Full-Length Questions</option>
                  </select>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading}
                type="submit"
                className="w-full py-4 rounded-xl font-bold text-base bg-gradient-to-r from-blue-600 via-blue-500 to-emerald-500 hover:opacity-95 transition shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" /> {stepText}
                  </>
                ) : user.isPro || user.isAdmin || freeDownloadsRemaining > 0 ? (
                  <>
                    <Sparkles className="w-5 h-5" /> Generate {mode === "PYQ" ? "PYQ Bank" : "Revision Bank"} & Solutions
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5" /> Free Limit Reached • Unlock Lifetime Access (₹49)
                  </>
                )}
              </motion.button>
            </form>

            {error && (
              <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
                {error}
              </div>
            )}

            {/* ACTIVE BANK DOWNLOAD & PREVIEW SECTION */}
            <AnimatePresence>
              {activeBank && (
                <motion.div
                  initial={{ opacity: 1, y: 0 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-10 pt-8 border-t border-white/10"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                    <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>
                        {activeBank.topic} ({activeBank.data.questions.length} Questions) Ready!
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">
                      {user.isPro || user.isAdmin || user.downloadedTopicIds.includes(activeBank.id)
                        ? "✓ Unlocked Topic"
                        : `Download uses 1 of ${freeDownloadsRemaining} free topic credits`}
                    </span>
                  </div>

                  {/* 2 SEPARATE PDF DOWNLOAD BUTTONS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    <button
                      onClick={() => handleDownloadClick(activeBank, "Questions")}
                      className="flex items-center justify-between p-5 rounded-2xl bg-blue-600/15 border border-blue-500/30 hover:bg-blue-600/25 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 text-left">
                        <FileText className="w-8 h-8 text-blue-400" />
                        <div>
                          <p className="font-bold text-white">1. Question Bank PDF</p>
                          <p className="text-xs text-gray-400">Printable Exam-Paper Format</p>
                        </div>
                      </div>
                      <Download className="w-5 h-5 text-blue-400" />
                    </button>

                    <button
                      onClick={() => handleDownloadClick(activeBank, "Solutions")}
                      className="flex items-center justify-between p-5 rounded-2xl bg-emerald-600/15 border border-emerald-500/30 hover:bg-emerald-600/25 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 text-left">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                        <div>
                          <p className="font-bold text-white">2. Step-by-Step Solutions PDF</p>
                          <p className="text-xs text-gray-400">Provisions, Working Notes & Answers</p>
                        </div>
                      </div>
                      <Download className="w-5 h-5 text-emerald-400" />
                    </button>
                  </div>

                  {/* LIVE PREVIEW */}
                  <div className="bg-black/50 border border-white/10 rounded-2xl p-5">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setPreviewTab("QUESTIONS")}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                            previewTab === "QUESTIONS" ? "bg-blue-600 text-white" : "bg-white/5 text-gray-400 hover:text-white"
                          }`}
                        >
                          Questions Preview ({activeBank.data.questions.length})
                        </button>
                        <button
                          onClick={() => setPreviewTab("SOLUTIONS")}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                            previewTab === "SOLUTIONS" ? "bg-emerald-600 text-white" : "bg-white/5 text-gray-400 hover:text-white"
                          }`}
                        >
                          Solutions Preview
                        </button>
                      </div>
                      <span className="text-[11px] text-gray-400">Download PDF for complete set</span>
                    </div>

                    <div className="max-h-[360px] overflow-y-auto space-y-4 pr-2">
                      {previewTab === "QUESTIONS"
                        ? activeBank.data.questions.map((q: any, idx: number) => {
                            const isLockedPreview =
                              !user.isPro &&
                              !user.isAdmin &&
                              !user.downloadedTopicIds.includes(activeBank.id) &&
                              idx >= 2;

                            const matchingSol = activeBank.data.solutions.find((s: any) => s.qNo === q.qNo);
                            const isRevealed = !!revealedAnswers[q.qNo];

                            return (
                              <div key={q.qNo} className="p-4 rounded-xl bg-zinc-900/90 border border-white/10 relative overflow-hidden">
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-xs font-bold text-blue-400">Q{q.qNo}. [{q.source}]</span>
                                  <span className="text-xs px-2 py-0.5 rounded bg-white/5 text-gray-300 font-semibold">{q.marks}</span>
                                </div>
                                <p className={`text-sm text-gray-200 whitespace-pre-line leading-relaxed ${isLockedPreview ? "blur-xs select-none" : ""}`}>
                                  {q.questionText}
                                </p>

                                {isLockedPreview ? (
                                  <div className="mt-2 flex items-center justify-between text-xs text-amber-400 font-semibold">
                                    <span>🔒 Download PDF above to unlock Q{q.qNo}–Q{activeBank.data.questions.length}</span>
                                  </div>
                                ) : (
                                  matchingSol && (
                                    <div className="mt-3 pt-2 border-t border-white/5">
                                      <button
                                        onClick={() => setRevealedAnswers({ ...revealedAnswers, [q.qNo]: !isRevealed })}
                                        className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer font-medium"
                                      >
                                        {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                        {isRevealed ? "Hide Answer" : "View Answer & Working Notes"}
                                      </button>
                                      {isRevealed && (
                                        <div className="mt-2 p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/20 text-xs text-gray-300 space-y-1.5">
                                          {matchingSol.provisionOrFormula && (
                                            <p className="text-blue-300 font-semibold">{matchingSol.provisionOrFormula}</p>
                                          )}
                                          <p className="whitespace-pre-line">{matchingSol.workingNotes}</p>
                                          <p className="text-emerald-400 font-bold pt-1">Answer: {matchingSol.finalAnswer}</p>
                                        </div>
                                      )}
                                    </div>
                                  )
                                )}
                              </div>
                            );
                          })
                        : activeBank.data.solutions.map((s: any, idx: number) => {
                            const isLockedPreview =
                              !user.isPro &&
                              !user.isAdmin &&
                              !user.downloadedTopicIds.includes(activeBank.id) &&
                              idx >= 2;

                            return (
                              <div key={s.qNo} className="p-4 rounded-xl bg-zinc-900/90 border border-emerald-500/20">
                                <p className="text-xs font-bold text-emerald-400 mb-1.5">Solution to Q{s.qNo}:</p>
                                <div className={isLockedPreview ? "blur-xs select-none" : ""}>
                                  {s.provisionOrFormula && (
                                    <p className="text-xs text-blue-300 font-semibold mb-1.5">{s.provisionOrFormula}</p>
                                  )}
                                  <p className="text-xs text-gray-300 whitespace-pre-line leading-relaxed mb-2">{s.workingNotes}</p>
                                  <p className="text-xs font-bold text-white bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-lg">
                                    Final Answer: {s.finalAnswer}
                                  </p>
                                </div>
                                {isLockedPreview && (
                                  <p className="mt-2 text-xs text-amber-400 font-semibold">
                                    🔒 Download Answer Key PDF above to view complete solution
                                  </p>
                                )}
                              </div>
                            );
                          })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* SIDE SLIDE-OVER DRAWER: SESSION PDF LIBRARY */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-xs z-40"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 260 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-zinc-950 border-l border-white/15 p-6 z-50 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-5 h-5 text-blue-400" />
                  <h3 className="font-bold text-lg">Session PDF Library</h3>
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-gray-400 mt-3 mb-4">
                Free users can download PDFs for up to <b>2 topics</b>. Each topic includes both the Question Bank and Answer Key PDFs:
              </p>

              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {savedLibrary.length === 0 ? (
                  <div className="text-center py-16 text-gray-500 text-sm">
                    No question banks generated yet in this session.
                  </div>
                ) : (
                  savedLibrary.map((item) => (
                    <div
                      key={item.id}
                      className={`p-4 rounded-2xl border transition ${
                        activeBank?.id === item.id
                          ? "bg-blue-950/30 border-blue-500/40"
                          : "bg-zinc-900/80 border-white/10"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2 mb-1.5">
                        <div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            item.mode === "PYQ" ? "bg-blue-500/20 text-blue-300" : "bg-emerald-500/20 text-emerald-300"
                          }`}>
                            {item.mode} • {item.data.questions.length} Qs
                          </span>
                          <h4 className="font-bold text-sm text-white mt-1.5">{item.topic}</h4>
                          <p className="text-[11px] text-gray-400">{item.level} • {item.subject}</p>
                        </div>
                        <button
                          onClick={() => deleteHistoryItem(item.id)}
                          title="Remove from list"
                          className="text-gray-500 hover:text-red-400 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-3">
                        <Clock className="w-3 h-3" /> {item.createdAt}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleDownloadClick(item, "Questions")}
                          className="py-2 px-3 rounded-xl bg-blue-600/20 border border-blue-500/30 hover:bg-blue-600/30 text-blue-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" /> Questions PDF
                        </button>
                        <button
                          onClick={() => handleDownloadClick(item, "Solutions")}
                          className="py-2 px-3 rounded-xl bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" /> Answers PDF
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ₹49 ONE-TIME PAYMENT MODAL */}
      <AnimatePresence>
        {showUpgradeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-zinc-900 border border-amber-500/30 rounded-3xl max-w-md w-full p-8 text-center shadow-2xl"
            >
              <div className="w-14 h-14 bg-amber-500/15 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4 text-amber-400">
                <Crown className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-extrabold mb-1">Unlock Lifetime Access — ₹49</h3>
              <p className="text-xs text-amber-400 font-semibold mb-4">ONE-TIME PAYMENT • NO MONTHLY SUBSCRIPTION</p>
              <p className="text-sm text-gray-400 mb-6">
                You have used your <b>2 Free Topic</b> downloads. Pay ₹49 once to unlock unlimited PYQ and Revision PDFs across all CA levels and subjects forever.
              </p>

              <div className="bg-black/60 border border-white/10 rounded-2xl p-4 mb-6 text-left space-y-2 text-sm">
                <p className="flex items-center gap-2 text-emerald-400">✓ Unlimited Topics & Subjects (Foundation / Inter / Final)</p>
                <p className="flex items-center gap-2 text-emerald-400">✓ Fresh Unseen ICAI-Pattern Practice Sets Every Time</p>
                <p className="flex items-center gap-2 text-emerald-400">✓ Complete Working Notes & Step-by-Step Solutions PDFs</p>
              </div>

              <a
                href="https://rzp.io/l/YOUR_RAZORPAY_49_LINK"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-black hover:opacity-95 transition mb-3"
              >
                <CreditCard className="w-4 h-4" /> Pay ₹49 Once via Razorpay (UPI / Card)
              </a>

              <button
                onClick={handleUnlockPro}
                className="text-xs text-gray-400 hover:text-white underline cursor-pointer block mx-auto mb-3"
              >
                (Test Mode: Click here to simulate ₹49 payment success)
              </button>

              <button
                onClick={() => setShowUpgradeModal(false)}
                className="text-xs text-gray-500 hover:text-gray-300 cursor-pointer"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}