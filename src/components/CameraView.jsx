export default function CameraView({ videoRef }) {
  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      style={{
        width: 360,
        borderRadius: 12,
        transform: "scaleX(-1)",
      }}
    />
  );
}
