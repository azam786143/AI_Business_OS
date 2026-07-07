import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: parse transaction using Gemini 3.5 Flash
  app.post("/api/parse-transaction", async (req, res) => {
    const { sentence } = req.body;

    if (!sentence || typeof sentence !== "string") {
      return res.status(400).json({ error: "Sentence is required" });
    }

    const trimmedSentence = sentence.trim();

    // Check if API key is present
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
      try {
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });

        const prompt = `You are an AI Operational Parser for AI Business OS (a business management system).
The user is a small business owner who has spoken or typed a natural language sentence describing something that happened in their business (e.g., "we received 25 shirts", "customer ordered 5 jeans").

You must parse this sentence and output a highly structured JSON response that conforms EXACTLY to the following schema:
{
  "action": "stock_in" | "sale" | "query",
  "item": "string",
  "qty": number,
  "inventory_change": number,
  "invoice": { "customer": "string", "amount": number } | null,
  "whatsapp_message": "string" | null,
  "profit_change": number,
  "alert": "string" | null
}

Strict Rules:
1. "action" must be either "stock_in" (inventory restock), "sale" (customer order/purchase), or "query" (predictive survival or general status question).
2. "item" must be either "Casual Shirts", "Denim Jeans" (if it matches or is related to shirts or jeans), or a generic descriptor if not shirts or jeans.
3. "qty" must be the absolute quantity of items mentioned, or 0 if none.
4. "inventory_change" is positive for "stock_in" (e.g. +25), negative for "sale" (e.g. -5), or 0 for "query".
5. "invoice":
   - If action is "sale", invoice MUST be an object. Estimate the total amount: assume Casual Shirts sell for ₹1000 each and Denim Jeans sell for ₹1500 each.
   - For customer name: extract the name from the sentence if present (e.g., "Rohan", "Aman", "Customer"), else default to a professional name like "Client Order" or "Premium Walk-in".
   - If action is NOT "sale", invoice MUST be null.
6. "whatsapp_message":
   - Generate a short, realistic, friendly WhatsApp message template with double checkmark ticks ready for delivery.
   - Example for stock_in: "Supplier Alert: Restocked [qty] units of [item] successfully. Stock counts updated."
   - Example for sale: "Order Confirmation: Hi [customer], we received your order for [qty] units of [item] totaling ₹[amount]. Dispatched shortly! - AI Business OS"
   - For query: null.
7. "profit_change":
   - For "sale": assume profit is ₹400 per Casual Shirt and ₹600 per Denim Jeans. For example, if 5 jeans are ordered, profit_change is 3000.
   - For "stock_in" and "query": 0.
8. "alert":
   - Provide a short 1-sentence action logs notification summarizing what was parsed. E.g., "Restocked 25 Casual Shirts" or "Processed sale of 5 Denim Jeans (+₹3,000 profit)".
9. Respond ONLY with valid, parsable raw JSON. Do NOT wrap it in markdown block quotes (do not include \`\`\`json or \`\`\`), do not include any explanatory text before or after.

Analyze the statement and return the parsed operational JSON payload:
"${trimmedSentence}"`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json"
          }
        });

        const text = response.text || "";
        const cleanJsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const parsed = JSON.parse(cleanJsonStr);
        return res.json({ success: true, data: parsed, source: "gemini" });
      } catch (err: any) {
        console.error("Gemini parse failed. Falling back to local parser.", err);
        const fallbackData = localParse(trimmedSentence);
        return res.json({ success: true, data: fallbackData, source: "fallback_server_error", error: err.message });
      }
    } else {
      // Use local parser if API key is missing
      const fallbackData = localParse(trimmedSentence);
      return res.json({ success: true, data: fallbackData, source: "fallback_no_key" });
    }
  });

  // Smart local parser fallback
  function localParse(sentence: string) {
    const text = sentence.toLowerCase().trim();

    let action: "stock_in" | "sale" | "query" = "query";
    let item = "General Goods";
    let qty = 0;
    let inventory_change = 0;
    let invoice: { customer: string; amount: number } | null = null;
    let whatsapp_message: string | null = null;
    let profit_change = 0;
    let alert = "";

    // Check for predictive survival triggers
    if (text.includes("survive") || text.includes("survival") || text.includes("month") || text.includes("forecast") || text.includes("how is business")) {
      action = "query";
      item = "none";
      alert = "Predictive survival query analyzed.";
      return {
        action,
        item,
        qty,
        inventory_change,
        invoice,
        whatsapp_message,
        profit_change,
        alert
      };
    }

    // Extract first number from string
    const qtyMatch = text.match(/\d+/);
    qty = qtyMatch ? parseInt(qtyMatch[0]) : 0;

    // Detect items
    if (text.includes("shirt")) {
      item = "Casual Shirts";
    } else if (text.includes("jean")) {
      item = "Denim Jeans";
    }

    // Check specific pre-tested rehearsals
    if (text.includes("received") && text.includes("shirt")) {
      action = "stock_in";
      item = "Casual Shirts";
      qty = qty || 25;
      inventory_change = qty;
      whatsapp_message = `Supplier Alert: Received ${qty} Casual Shirts at warehouse. Stock count has been successfully updated. ✔️`;
      alert = `Restocked ${qty} Casual Shirts into warehouse inventory.`;
    } else if ((text.includes("ordered") || text.includes("order")) && text.includes("jean")) {
      action = "sale";
      item = "Denim Jeans";
      qty = qty || 5;
      inventory_change = -qty;
      const amount = qty * 1500; // ₹7,500
      invoice = { customer: "Rohan Sharma (Demo Client)", amount };
      profit_change = qty * 600; // ₹3,000
      whatsapp_message = `Order Confirmation: Hello Rohan Sharma, thank you for ordering ${qty} Denim Jeans! Total: ₹${amount.toLocaleString()}. Dispatched within 24h. ✔️`;
      alert = `Processed sale of ${qty} Denim Jeans. Profit: +₹${profit_change.toLocaleString()}. Invoice generated.`;
    } else {
      // General heuristic mapping
      const isStockIn = text.includes("received") || text.includes("restock") || text.includes("add") || text.includes("stock") || text.includes("supplier") || text.includes("bought");
      const isSale = text.includes("order") || text.includes("sold") || text.includes("client") || text.includes("customer") || text.includes("sale");

      if (isStockIn) {
        action = "stock_in";
        inventory_change = qty || 10;
        qty = qty || 10;
        whatsapp_message = `Supplier Alert: Checked-in ${qty} units of ${item} at the Central Hub. Stock count refreshed. ✔️`;
        alert = `Restocked ${qty} ${item} into warehouse inventory.`;
      } else {
        // default to sale
        action = "sale";
        qty = qty || 1;
        inventory_change = -qty;
        const pricePerItem = item === "Casual Shirts" ? 1000 : 1500;
        const profitPerItem = item === "Casual Shirts" ? 400 : 600;
        const amount = qty * pricePerItem;
        profit_change = qty * profitPerItem;
        invoice = { customer: "Walk-in Client", amount };
        whatsapp_message = `Order Receipt: Thanks for purchasing ${qty} units of ${item}! Bill amount: ₹${amount.toLocaleString()}. Visit again! ✔️`;
        alert = `Processed sale of ${qty} ${item}. Total: ₹${amount.toLocaleString()}. Profit: +₹${profit_change.toLocaleString()}.`;
      }
    }

    return {
      action,
      item,
      qty,
      inventory_change,
      invoice,
      whatsapp_message,
      profit_change,
      alert
    };
  }

  // Handle Vite middleware in development or express.static in production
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
    console.log(`AI Business OS running on port ${PORT}`);
  });
}

startServer();
