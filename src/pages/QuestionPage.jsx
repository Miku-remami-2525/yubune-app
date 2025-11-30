import { useState, useRef } from "react";

export default function QuestionPage() {
  const [audioURL, setAudioURL] = useState(null);
  const [summary, setSummary] = useState("");
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  // －－－ 質問 －－－
  const questionText =
    "今日いちばん心が動いたのはどっち？ A：嬉しかった瞬間、B：モヤっとした瞬間。";

  // －－－ 音声読み上げ（TTS）－－－
  const speak = (text) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ja-JP";
    speechSynthesis.speak(utter);
  };

  // －－－ 録音開始 －－－
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Safari対応
      const mimeType = MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "audio/webm";

      const recorder = new MediaRecorder(stream, { mimeType });

      recorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        const url = URL.createObjectURL(blob);
        setAudioURL(url);
        uploadToAPI(blob);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
    } catch (err) {
      alert("マイクの許可が必要です！");
      console.error(err);
    }
  };

  // －－－ 録音停止 －－－
  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
  };

  // －－－ Whisper → GPT 送信 －－－
  const uploadToAPI = async (blob) => {
    const formData = new FormData();
    formData.append("file", blob, "voice.mp4");

    const res = await fetch("/api/transcribe", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setSummary(data.summary);
  };

  // －－－ YUBUNE開始（1タップで全部）－－－
  const startYubuneMode = () => {
    speak("YUBUNEモードを開始します。");
    setTimeout(() => {
      speak(questionText);
      startRecording();
    }, 1500);

    // 60秒後自動停止
    setTimeout(() => {
      stopRecording();
      speak("録音を終了しました。お風呂から出たら今日の一言を確認してください。");
    }, 60000);
  };

  return (
    <div style={styles.container}>
      <h2>YUBUNE（お風呂モード）</h2>

      <button onClick={startYubuneMode} style={styles.mainButton}>
        🚿 YUBUNE開始
      </button>

      {/* 録音確認 */}
      {audioURL && (
        <div style={{ marginTop: "25px" }}>
          <p>録音を確認：</p>
          <audio controls src={audioURL}></audio>
        </div>
      )}

      {/* 今日の一言 */}
      {summary && (
        <div style={{ marginTop: "30px" }}>
          <h3>今日の一言</h3>
          <p>{summary}</p>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "40px",
    textAlign: "center",
    fontFamily: "sans-serif",
    color: "white",
  },
  mainButton: {
    padding: "15px 25px",
    fontSize: "20px",
    borderRadius: "10px",
    cursor: "pointer",
  },
};
