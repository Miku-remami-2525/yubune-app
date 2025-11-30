export const config = {
  runtime: "edge",
};

export default async function handler(req) {
  try {
    // ① ブラウザから送られたFormDataを取得
    const formData = await req.formData();
    const file = formData.get("file");

    // ② Whisper API（音声 → テキスト）
    const whisperRes = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: (() => {
        const fd = new FormData();
        fd.append("file", file, "voice.mp4");
        fd.append("model", "whisper-1");
        return fd;
      })(),
    });

    const whisperJson = await whisperRes.json();
    const text = whisperJson.text;

    // ③ GPT（1フレーズの今日の一言を生成）
    const summaryRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "入力された文章を1フレーズの“今日の象徴ワード”へ変換してください。",
          },
          { role: "user", content: text },
        ],
      }),
    });

    const summaryJson = await summaryRes.json();
    const summary = summaryJson.choices[0].message.content;

    // ④ 結果をブラウザへ返す
    return new Response(JSON.stringify({ summary }), {
      headers: { "Content-Type": "application/json" },
    });

  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Server error" }), {
      status: 500,
    });
  }
}
