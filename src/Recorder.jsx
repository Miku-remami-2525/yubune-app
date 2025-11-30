import React, { useState } from "react";

function Recorder() {
  const [isRecording, setIsRecording] = useState(false);

  const startRecording = () => {
    setIsRecording(true);
    // ここに録音開始ロジックを書く（後で実装）
  };

  const stopRecording = () => {
    setIsRecording(false);
    // ここに録音停止ロジックを書く（後で実装）
  };

  return (
    <div>
      <h2>Recorder</h2>
      {!isRecording ? (
        <button onClick={startRecording}>Start Recording</button>
      ) : (
        <button onClick={stopRecording}>Stop Recording</button>
      )}
    </div>
  );
}

export default Recorder;
