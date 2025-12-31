import { useRef, useEffect } from "react";

export default function DraggableSticker({ sticker, onCommit }) {
  const ref = useRef(null);
  const pos = useRef({ x: sticker.x, y: sticker.y });
  const start = useRef({ x: 0, y: 0 });

  useEffect(() => {
    pos.current = { x: sticker.x, y: sticker.y };
    if (ref.current) {
      ref.current.style.transform = `translate3d(${sticker.x}px, ${sticker.y}px, 0)`;
    }
  }, [sticker.x, sticker.y]);

  const onPointerDown = (e) => {
    start.current = {
      x: e.clientX - pos.current.x,
      y: e.clientY - pos.current.y,
    };
    e.target.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!e.target.hasPointerCapture(e.pointerId)) return;

    const x = e.clientX - start.current.x;
    const y = e.clientY - start.current.y;

    pos.current = { x, y };
    ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const onPointerUp = () => {
    onCommit(pos.current);
  };

  return (
    <div
      ref={ref}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      style={{
        position: "absolute",
        fontSize: sticker.size,
        cursor: "grab",
        userSelect: "none",
        touchAction: "none",
        willChange: "transform",
      }}
    >
      {sticker.text}
    </div>
  );
}
