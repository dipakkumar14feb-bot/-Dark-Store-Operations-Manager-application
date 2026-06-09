import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "5mb" }));

  // Helper to lazily initialize the Gemini API client
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient() {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is not defined");
      }
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // --- API Endpoints ---

  // Health-check
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // AI Endpoint: Dark Store Operations Assistant / Planner / Reporter
  app.post("/api/ai/copilot", async (req, res) => {
    const { action, payload } = req.body;

    try {
      const ai = getGeminiClient();
      let prompt = "";
      
      if (action === "replenish") {
        prompt = `You are an expert Dark Store Logistics and Inventory Planner.
Given the following low-stock inventory items, write a professional draft purchase order & replenishment suggestion plan. Include estimated delivery schedules, critical priority marking, and supplier coordination notes. Let the tone be executive and operational.

Low-Stock Items:
${JSON.stringify(payload.items, null, 2)}

Provide the response in clear Markdown with headers, bullet points, and a professional delivery summary table.`;
      } 
      else if (action === "schedule") {
        prompt = `You are a Dark Store Ops General Manager and Workforce Coordinator.
We need to generate a balanced manpower and shift schedule for tomorrow based on:
Store Staff List: ${JSON.stringify(payload.staff, null, 2)}
Workload Level Forecast: ${payload.workloadLevel} (e.g., High, Normal, Low)
Operational Focus: ${payload.focusArea} (e.g., Rapid Dispatch, Inbound Backlog, Hygiene Audit, Stock Audit)

Suggest a structured, fair shift allocation chart (Morning 06:00-14:00, Evening 14:00-22:00, Night 22:00-06:00).
Define key assignments (Receiving Lead, Picking Supervisor, Dispatch Coordinator, Safety & Cleanliness Marshal).
Write feedback on productivity optimization and manpower gaps if any.
Provide the response in elegant Markdown format.`;
      } 
      else if (action === "report") {
        prompt = `You are a Dark Store Operations Analyst. We need to formulate the Daily Operational Summary Report for the business stakeholders based on the current stats:
KPIs:
- Total Orders Processed: ${payload.kpis.ordersCount}
- Order Accuracy Rate: ${payload.kpis.accuracy}%
- Avg Dispatch Time: ${payload.kpis.avgDispatch} mins
- Estimated Shrinkage Value: $${payload.kpis.shrinkage}
- Hygiene & Compliance Standards Rating: ${payload.kpis.hygieneRating}/5 Star

Store Operations Notes:
- Logged Outbounds: ${JSON.stringify(payload.outbounds, null, 2)}
- Stock Actions Audit Log: ${JSON.stringify(payload.auditLog, null, 2)}
- Recent Compliance Checked Items: ${JSON.stringify(payload.compliance, null, 2)}

Provide an analytical executive report in beautiful Markdown. Highlight notable patterns (e.g., high dispatch times, shrinkage sources, food safety alerts), draw 3 strategic recommendations to improve tomorrow's flow, and end with a formal operational certification sign-off.`;
      } 
      else if (action === "chat") {
        prompt = `You are an expert, proactive Dark Store Operational Coach and Food Safety Compliance Specialist.
Explain any dark store workflow rules, SOPs (Standard Operating Procedures), cold-chain hygiene, FMCG local business laws, or order picking efficiency hacks to the manager.
Respond to the manager's query clearly, outlining steps, action points, and best practices.

Manager's Query:
"${payload.text}"

Context and current state:
- Inventory status summary: ${payload.inventoryCount} items total.
- Active Staff: ${payload.staffCount} crew members.
- Compliance level: ${payload.hygieneRating}/5 score.

Provide a concise, direct, operational response in Markdown. Do not include mock files or telemetry lines.`;
      } 
      else {
        return res.status(400).json({ error: "Unknown action specified" });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      return res.json({ result: response.text });
    } catch (error: any) {
      console.error("Gemini Copilot Error:", error);
      return res.status(500).json({ 
        error: error.message || "Failed to communicate with AI Copilot. Ensure GEMINI_API_KEY is configured in Secrets." 
      });
    }
  });

  // --- Static Asset Serving & SPA Setup ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[DarkStoreServer] Running on http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer().catch((err) => {
  console.error("FATAL: Failed to start Dark Store server", err);
  process.exit(1);
});
