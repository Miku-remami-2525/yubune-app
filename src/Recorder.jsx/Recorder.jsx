import { useRef, useState } from "react";

export default function Recorder() {
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const [audioURL, setAudioURL] = useState(null);

  // Safari 判定
  const isSafari =
    /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Safari対応：mp4が使えるなら mp4、ダメなら webm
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
        setAudioURL(url); // Safari でも Chrome でも再生できる
      };

      recorder.start();
      mediaRecorderRef.current = recorder;

    } catch (err) {
      alert("マイクの許可が必要です！");
      console.error(err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div style={{ padding: "40px", color: "white" }}>
      <h2>録音テスト（Safari対応）</h2>

      <button onClick={startRecording}>🎙 録音開始</button>
      <button onClick={stopRecording}>■ 停止</button>

      {/* SafariでもChromeでも再生可能 */}
      {audioURL && (
        <div style={{ marginTop: "20px" }}>
          <p>録音を確認：</p>
          <audio controls src={audioURL}></audio>
        </div>
      )}
    </div>
  );
}
