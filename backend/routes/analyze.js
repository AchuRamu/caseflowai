// routes/analyze.js
const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const Anthropic = require("@anthropic-ai/sdk");
const pool = require("../db");

const router = express.Router();
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Store files in memory (not disk) — safer for sensitive legal docs
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 10 }, // 20MB per file, max 10 files
  fileFilter: (req, file, cb) => {
    const allowed = ["application/pdf", "text/plain"];
    if (allowed.includes(file.mimetype) || file.originalname.endsWith(".txt")) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and TXT files are supported."));
    }
  },
});

// ─── Extract text from uploaded files ─────────────────────────────
async function extractText(files) {
  const texts = [];
  for (const file of files) {
    if (file.mimetype === "application/pdf") {
      try {
        const data = await pdfParse(file.buffer);
        texts.push(`[Document: ${file.originalname}]\n${data.text}`);
      } catch {
        texts.push(`[Document: ${file.originalname} — could not extract text from PDF]`);
      }
    } else {
      texts.push(`[Document: ${file.originalname}]\n${file.buffer.toString("utf-8")}`);
    }
  }
  return texts.join("\n\n---\n\n");
}

// ─── The AI system prompt ──────────────────────────────────────────
const SYSTEM_PROMPT = `You are a legal document analyst for a law firm. You extract and organize information from medical records, legal filings, and case documents to help attorneys prepare cases faster.

You are NOT making legal judgments. You are ONLY organizing and summarizing factual information from documents.

Always respond with a single valid JSON object — no markdown, no backticks, no preamble:

{
  "title": "Short descriptive case title (6-10 words)",
  "summary": "3-4 sentence plain-language summary of the case",
  "keyFindings": "2-3 sentences of what is most urgent for the attorney to know",
  "parties": [
    { "role": "Patient|Plaintiff|Defendant|Doctor|Hospital|Attorney|etc", "name": "Full name or 'Unknown'" }
  ],
  "timeline": [
    {
      "date": "Month DD, YYYY (or 'Approx. [month/year]' if uncertain)",
      "event": "What happened — be specific and factual",
      "flag": "none|low|medium|high",
      "flagReason": "Why this is flagged for attorney review (empty string if none)"
    }
  ],
  "flags": [
    {
      "severity": "high|medium|low",
      "category": "Documentation Gap|Care Delay|Contradictory Records|Unusual Change|Missing Records|Procedural Issue",
      "description": "Specific description of what an attorney should review and why"
    }
  ],
  "documentQuality": "good|partial|poor",
  "documentNotes": "Notes about completeness, missing pages, unclear sections, or OCR issues"
}

Flag severity:
- high: potential care errors, unexplained delays, direct contradictions, critical missing records
- medium: gaps in notes, inconsistencies, unusual condition changes worth investigating  
- low: minor observations, minor gaps, items that may need follow-up

Be thorough but accurate. If information is not in the documents, say so — do not invent facts.`;

// ─── POST /api/analyze ────────────────────────────────────────────
router.post("/", upload.array("files"), async (req, res) => {
  try {
    const { pastedText, caseTitle } = req.body;
    const files = req.files || [];

    if (files.length === 0 && !pastedText?.trim()) {
      return res.status(400).json({ error: "Please upload at least one document or paste text." });
    }

    // Extract text from files
    let documentContent = "";
    if (files.length > 0) {
      documentContent = await extractText(files);
    }
    if (pastedText?.trim()) {
      documentContent += `\n\n[Pasted Text Content]:\n${pastedText.trim()}`;
    }

    if (documentContent.length > 150000) {
      documentContent = documentContent.substring(0, 150000) + "\n\n[Content truncated — document too long]";
    }

    // Call Claude
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Analyze these legal/medical documents and return structured JSON:\n\n${documentContent}`,
        },
      ],
    });

    const rawText = message.content.map((b) => b.text || "").join("");
    const clean = rawText.replace(/```json|```/g, "").trim();
    const analysis = JSON.parse(clean);

    // Save to database
    const savedCase = await pool.query(
      `INSERT INTO cases (user_id, title, summary, key_findings, parties, timeline, flags, raw_text)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, created_at`,
      [
        req.user.id,
        caseTitle || analysis.title || "Untitled Case",
        analysis.summary,
        analysis.keyFindings,
        JSON.stringify(analysis.parties || []),
        JSON.stringify(analysis.timeline || []),
        JSON.stringify(analysis.flags || []),
        documentContent.substring(0, 10000), // Save first 10k chars of raw text
      ]
    );

    res.json({
      caseId: savedCase.rows[0].id,
      createdAt: savedCase.rows[0].created_at,
      ...analysis,
    });
  } catch (err) {
    console.error("Analysis error:", err);
    if (err.message?.includes("JSON")) {
      return res.status(500).json({ error: "AI response could not be parsed. Please try again." });
    }
    res.status(500).json({ error: "Analysis failed: " + err.message });
  }
});

module.exports = router;
