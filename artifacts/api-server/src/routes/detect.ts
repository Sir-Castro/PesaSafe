import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  DetectScamMessageBody,
  DetectFakeScreenshotBody,
  DetectScamCallBody,
  VerifyTransactionBody,
} from "@workspace/api-zod";

const router = Router();

const SYSTEM_PROMPT = `You are an expert AI fraud and scam detection system specializing in African mobile money fraud, particularly M-PESA and similar services in Kenya, Uganda, Tanzania, Ghana, and other African markets. You analyze messages, calls, screenshots, and transactions to identify fraudulent activity.

You must respond ONLY with a valid JSON object (no markdown, no code blocks) with these exact fields:
- riskLevel: "safe" | "low" | "medium" | "high" | "critical"
- isScam: boolean
- confidence: number 0-100
- summary: string (1-2 sentences)
- reasons: string[] (specific red flags or why it's safe, max 5)
- recommendations: string[] (actionable steps, max 4)

Be precise, direct, and helpful. Prioritize user safety. When in doubt, err on the side of caution.`;

async function analyzeWithAI(userPrompt: string): Promise<{
  riskLevel: string;
  isScam: boolean;
  confidence: number;
  summary: string;
  reasons: string[];
  recommendations: string[];
}> {
  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 1024,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  try {
    return JSON.parse(content);
  } catch {
    return {
      riskLevel: "medium",
      isScam: false,
      confidence: 50,
      summary: "Unable to fully analyze. Exercise caution.",
      reasons: ["Analysis could not be completed"],
      recommendations: ["Verify through official M-PESA channels"],
    };
  }
}

router.post("/detect/message", async (req, res) => {
  const parsed = DetectScamMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { message } = parsed.data;
  const prompt = `Analyze this SMS/message for M-PESA scam patterns. Common scams include: fake prize notifications, requests to share PIN, fake urgent transfer requests, impersonation of M-PESA agents, phishing links, requests to reverse transactions, fake customer service messages.

Message to analyze:
"""
${message}
"""

Respond with JSON only.`;

  const result = await analyzeWithAI(prompt);
  res.json(result);
});

router.post("/detect/screenshot", async (req, res) => {
  const parsed = DetectFakeScreenshotBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { imageBase64, mimeType } = parsed.data;

  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 1024,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Analyze this payment screenshot for signs of tampering or forgery. Check for: inconsistent fonts, pixelation around numbers, unnatural text alignment, suspicious transaction codes, incorrect M-PESA branding, edited amounts, photoshopped elements, mismatched colors, or other indicators of a fake or doctored payment screenshot.

Respond with JSON only.`,
          },
          {
            type: "image_url",
            image_url: {
              url: `data:${mimeType};base64,${imageBase64}`,
              detail: "high",
            },
          },
        ],
      },
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  let result;
  try {
    result = JSON.parse(content);
  } catch {
    result = {
      riskLevel: "medium",
      isScam: false,
      confidence: 50,
      summary: "Screenshot analysis inconclusive. Verify transaction directly.",
      reasons: ["Could not fully analyze image"],
      recommendations: ["Verify transaction via official M-PESA app or *334#"],
    };
  }
  res.json(result);
});

router.post("/detect/call", async (req, res) => {
  const parsed = DetectScamCallBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { callerNumber, description } = parsed.data;
  const prompt = `Analyze this reported phone call for scam patterns. Common M-PESA call scams include: callers claiming to be M-PESA agents asking for PINs, fake prize winnings requiring activation fees, impersonation of Safaricom staff, urgent reversal requests, SIM swap fraud, OTP phishing, and investment scheme calls.

${callerNumber ? `Caller Number: ${callerNumber}` : "Caller number not provided"}
Call description:
"""
${description}
"""

Respond with JSON only.`;

  const result = await analyzeWithAI(prompt);
  res.json(result);
});

router.post("/verify/transaction", async (req, res) => {
  const parsed = VerifyTransactionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { transactionCode, amount, senderName, senderNumber, notes } = parsed.data;
  const prompt = `Verify if this M-PESA transaction appears legitimate. Check for: suspicious transaction code format (should be alphanumeric, ~10 chars), unusually large amounts, suspicious sender patterns, known scam number formats, or other red flags.

Transaction Details:
- Code: ${transactionCode}
- Amount: ${amount}
- Sender Name: ${senderName ?? "Not provided"}
- Sender Number: ${senderNumber ?? "Not provided"}
- Additional Notes: ${notes ?? "None"}

M-PESA transaction codes follow patterns like: QJK1234XYZ, NCI7891234, etc. (letters + numbers, ~10 chars)
Legitimate M-PESA shortcodes: 400200, 63902, 303030, Safaricom Business lines starting with 07xx or 01xx.

Respond with JSON only.`;

  const result = await analyzeWithAI(prompt);
  res.json(result);
});

export default router;
