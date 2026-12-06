import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

const ADMIN_EMAILS = ["nishantkumar35830@gmail.com"];

export async function POST(req) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: "GEMINI_API_KEY is missing in .env.local file." },
        { status: 500 }
      );
    }

    const forwarded = req.headers.get("x-forwarded-for");
    const userIp = forwarded ? forwarded.split(",")[0].trim() : "local-device";

    const { level, subject, topic, count, mode, email } = await req.json();
    const isAdmin = email && ADMIN_EMAILS.includes(email.toLowerCase());
    const uniqueSeed = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

    const ai = new GoogleGenAI({ apiKey });

    const modeInstruction =
      mode === "PYQ"
        ? `Focus 100% on authentic ICAI Past Exam Papers, RTPs, and MTPs from the last 7 years (May 2019 to May 2026) on "${topic}". Mention exact attempt tags like [ICAI Nov 2023 - 8 Marks] or [RTP May 2025 - 6 Marks].`
        : `CRITICAL SEED [${uniqueSeed}]: Create 100% BRAND-NEW, unseen ICAI-standard Revision & Mock Questions on "${topic}". Invent completely fresh company names, unique numerical figures, fresh dates, and tricky ICAI examiner adjustments. Do NOT repeat standard textbook examples.`;

    const prompt = `
    You are a Senior ICAI Examiner and Chartered Accountant Paper Setter for ${level}.
    Subject: ${subject}
    Chapter / Topic: ${topic}
    Mode: ${modeInstruction}
    Target Number of Questions: ${count}

    STRICT FORMATTING & QUALITY RULES:
    1. NO ONE-LINER QUESTIONS: Every question MUST be a proper ICAI exam-standard question (4 to 12 marks weightage) containing full scenario details, figures/balances, or specific legal/audit case facts with sub-parts (a), (b) where appropriate.
    2. DETAILED ICAI SOLUTIONS: Every solution MUST include:
       - Applicable Provision, Formula, Accounting Standard, or Section reference
       - Step-by-step detailed Working Notes and Calculations
       - Clear Final Conclusion or Answer.
    3. PLAIN TEXT FORMULAS ONLY: Never use LaTeX or backslashes (do NOT write \\frac, \\times, or \\sqrt). Write formulas in clean plain English like "(Kd x (1 - t))" or "EBIT / EBT".
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: mode === "REVISION" ? 0.9 : 0.4,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  qNo: { type: Type.INTEGER },
                  source: { type: Type.STRING },
                  marks: { type: Type.STRING },
                  questionText: { type: Type.STRING },
                },
                required: ["qNo", "source", "marks", "questionText"],
              },
            },
            solutions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  qNo: { type: Type.INTEGER },
                  provisionOrFormula: { type: Type.STRING },
                  workingNotes: { type: Type.STRING },
                  finalAnswer: { type: Type.STRING },
                },
                required: ["qNo", "provisionOrFormula", "workingNotes", "finalAnswer"],
              },
            },
          },
          required: ["questions", "solutions"],
        },
      },
    });

    const data = JSON.parse(response.text);
    return NextResponse.json({ success: true, data, userIp, isAdmin });
  } catch (error) {
    console.error("Generation Error:", error);
    return NextResponse.json(
      { success: false, error: `AI Error: ${error.message || "Please try again."}` },
      { status: 500 }
    );
  }
}