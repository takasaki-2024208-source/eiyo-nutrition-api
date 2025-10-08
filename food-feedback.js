import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // ← 安全なキーの使い方
});

export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });

  const { image } = req.body;
  if (!image) return res.status(400).json({ error: "No image provided" });

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "あなたは高校生向けの栄養アドバイザーです。写真を見て、栄養バランスや改善点を優しく教えてください。",
        },
        {
          role: "user",
          content:
            "この食べ物の写真を見て、高校生に合った健康的なアドバイスをください。",
        },
      ],
      modalities: ["text", "image"],
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: "この画像を分析してください" },
            { type: "input_image", image_url: `data:image/jpeg;base64,${image}` },
          ],
        },
      ],
    });

    res
      .status(200)
      .json({ feedback: completion.choices[0].message.content || "応答なし" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
