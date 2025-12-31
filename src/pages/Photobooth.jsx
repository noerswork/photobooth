import { useState, useRef } from "react";
import { useCamera } from "../hooks/useCamera";
import CameraView from "../components/CameraView";
import Countdown from "../components/Countdown";
import PhotoCanvas from "../components/PhotoCanvas";
import DraggableSticker from "../components/DraggableSticker";
import { sleep } from "../utils/sleep";

export default function Photobooth() {
  const { videoRef, ready } = useCamera();
  const [countdown, setCountdown] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [layout, setLayout] = useState("strip");
  const [background, setBackground] = useState({
    type: "gradient",
    value: "#111",
  });
  const [stickers, setStickers] = useState([]);
  const canvasRef = useRef(null);

  const backgrounds = [
    { label: "White", type: "color", value: "#fff" },
    { label: "Dark", type: "color", value: "#111" },
    { label: "Gold", type: "gradient", value: "#b8860b" },
    { label: "Chocolate", type: "gradient", value: "#d2691e" },
    { label: "Teal", type: "gradient", value: "#008080" },
    { label: "Purple", type: "gradient", value: "#800080" },
    { label: "Navy", type: "gradient", value: "#000080" },
    { label: "Olive", type: "gradient", value: "#808000" },
    { label: "Maroon", type: "gradient", value: "#800000" },
    { label: "Pink", type: "gradient", value: "#ffc0cb" },
  ];

  //   const addSticker = (text) => {
  //     // Place stickers in a staggered pattern on the photo area
  //     const offset = stickers.length * 10;
  //     const startX = 10 + (offset % 220);
  //     const startY = 10 + Math.floor(offset / 220) * 60;

  //     setStickers((s) => [
  //       ...s,
  //       {
  //         id: crypto.randomUUID(),
  //         text,
  //         x: startX,
  //         y: startY,
  //         size: 24,
  //       },
  //     ]);
  //   };

  //   const resizeSticker = (id, delta) => {
  //     setStickers((s) =>
  //       s.map((st) =>
  //         st.id === id ? { ...st, size: Math.max(24, st.size + delta) } : st
  //       )
  //     );
  //   };

  //   const deleteSticker = (id) => {
  //     setStickers((s) => s.filter((st) => st.id !== id));
  //   };

  function capture() {
    const v = videoRef.current;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    return c.toDataURL();
  }

  async function start() {
    const res = [];

    for (let i = 0; i < 4; i++) {
      for (let c = 3; c > 0; c--) {
        setCountdown(c);
        await sleep(1000);
      }
      setCountdown(null);
      res.push(capture());
      await sleep(800);
    }

    setPhotos(res);
  }

  const download = async () => {
    const canvas = await canvasRef.current.export();
    const link = document.createElement("a");
    link.download = "photobooth.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  function reset() {
    setPhotos([]);
    setStickers([]);
    setCountdown(null);
  }

  return (
    <div
      style={{
        display: "flex",
        gap: "20px",
        padding: 16,
        width: "100%",
        justifyContent: "center",
      }}
    >
      <div style={{ padding: 16, textAlign: "center" }}>
        <h2>📸 Online Photobooth</h2>
        <div style={{ position: "relative", display: "inline-block" }}>
          <CameraView videoRef={videoRef} />
          <Countdown value={countdown} />
        </div>

        <div>
          <button disabled={!ready} onClick={start}>
            START
          </button>
        </div>
      </div>

      <div>
        {photos.length === 4 && (
          <div style={{ display: "flex", gap: 20 }}>
            <div style={{ position: "relative", display: "inline-block" }}>
              <PhotoCanvas
                ref={canvasRef}
                photos={photos}
                layout={layout}
                frameColor={background}
                stickers={stickers}
              />

              {/* STICKERS (DOM layer for dragging) */}
              {stickers.map((st) => (
                <DraggableSticker
                  key={st.id}
                  sticker={st}
                  onCommit={(pos) =>
                    setStickers((s) =>
                      s.map((x) => (x.id === st.id ? { ...x, ...pos } : x))
                    )
                  }
                />
              ))}
            </div>

            <div>
              <div>
                <button onClick={() => setLayout("strip")}>Strip</button>
                <button onClick={() => setLayout("grid")}>Grid</button>
              </div>

              <div>
                {backgrounds.map((bg) => (
                  <button
                    key={bg.label}
                    onClick={() => setBackground(bg.value)}
                  >
                    {bg.label}
                  </button>
                ))}
              </div>

              <div style={{ marginTop: 12 }}>
                {/* ADD STICKER */}
                {/* <div>
                  <strong>Add Sticker:</strong>
                  <div style={{ marginTop: 6 }}>
                    {["🎉", "🎆", "✨", "🥳", "2025"].map((s) => (
                      <button key={s} onClick={() => addSticker(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div> */}

                {/* STICKER CONTROLS */}
                {/* {stickers.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <strong>Stickers:</strong>
                    {stickers.map((st) => (
                      <div
                        key={st.id}
                        style={{
                          marginTop: 6,
                          display: "flex",
                          gap: 4,
                          alignItems: "center",
                        }}
                      >
                        <span style={{ fontSize: 20 }}>{st.text}</span>
                        <button onClick={() => resizeSticker(st.id, 6)}>
                          ＋
                        </button>
                        <button onClick={() => resizeSticker(st.id, -6)}>
                          －
                        </button>
                        <button onClick={() => deleteSticker(st.id)}>✕</button>
                      </div>
                    ))}
                  </div>
                )} */}
              </div>

              <div style={{ marginTop: 12 }}>
                <button onClick={download}>Download</button>
                <button onClick={reset}>Reset</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
