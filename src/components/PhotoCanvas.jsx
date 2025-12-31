import { useEffect, useRef, forwardRef, useImperativeHandle } from "react";

const PHOTO_W = 900;
const PHOTO_H = 600;
const GAP = 16;
const FOOTER_H = 140;
const RADIUS = 20;

const PhotoCanvas = forwardRef(
  ({ photos, layout, frameColor, stickers = [] }, ref) => {
    const canvasRef = useRef(null);

    // PREVIEW RENDER (ASYNC SAFE)
    useEffect(() => {
      if (!photos.length) return;

      (async () => {
        await draw(
          canvasRef.current,
          photos,
          layout,
          frameColor,
          [], // no stickers in preview - use DOM overlay instead
          false // not exporting
        );
      })();
    }, [photos, layout, frameColor]);

    // EXPORT API
    useImperativeHandle(ref, () => ({
      async export() {
        const canvas = document.createElement("canvas");
        await draw(canvas, photos, layout, frameColor, stickers, true);
        return canvas;
      },
    }));

    return (
      <canvas
        ref={canvasRef}
        style={{
          width: "150px",
          maxWidth: "100%",
          borderRadius: 12,
        }}
      />
    );
  }
);

export default PhotoCanvas;

/* ================= DRAW LOGIC ================= */

async function draw(
  canvas,
  photos,
  layout,
  frameColor,
  stickers = [],
  isExport = false
) {
  const ctx = canvas.getContext("2d");

  const cols = layout === "grid" ? 2 : 1;
  const rows = layout === "grid" ? 2 : 4;

  canvas.width = cols * PHOTO_W + GAP * (cols + 1);
  canvas.height = rows * PHOTO_H + GAP * (rows + 1) + FOOTER_H;

  // normalize color
  const bgColor = typeof frameColor === "string" ? frameColor : "#eee";

  // background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // LOAD IMAGES (WAIT UNTIL READY)
  const images = await Promise.all(
    photos.map(
      (src) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        })
    )
  );

  // DRAW PHOTOS
  let i = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!images[i]) continue;

      const x = GAP + c * (PHOTO_W + GAP);
      const y = GAP + r * (PHOTO_H + GAP);

      ctx.save();
      roundRect(ctx, x, y, PHOTO_W, PHOTO_H, RADIUS);
      ctx.clip();

      // Cover fit: maintain aspect ratio and fill the frame
      const imgAspect = images[i].width / images[i].height;
      const frameAspect = PHOTO_W / PHOTO_H;

      let drawW, drawH, drawX, drawY;

      if (imgAspect > frameAspect) {
        // Image is wider than frame
        drawH = PHOTO_H;
        drawW = drawH * imgAspect;
        drawX = x - (drawW - PHOTO_W) / 2;
        drawY = y;
      } else {
        // Image is taller than frame
        drawW = PHOTO_W;
        drawH = drawW / imgAspect;
        drawX = x;
        drawY = y - (drawH - PHOTO_H) / 2;
      }

      ctx.drawImage(images[i], drawX, drawY, drawW, drawH);
      ctx.restore();

      i++;
    }
  }

  // FOOTER
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, canvas.height - FOOTER_H, canvas.width, FOOTER_H);

  // STICKERS (only when exporting)
  if (isExport && stickers.length > 0) {
    const displayWidth = 150; // from the style in the component
    const scale = canvas.width / displayWidth;

    stickers.forEach((st) => {
      ctx.font = `${st.size * scale}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Add shadow for better visibility
      ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 8 * scale;
      ctx.shadowOffsetX = 2 * scale;
      ctx.shadowOffsetY = 2 * scale;

      ctx.fillText(st.text, st.x * scale, st.y * scale);

      // Reset shadow
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    });
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
