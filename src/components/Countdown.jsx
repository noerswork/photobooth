export default function Countdown({ value }) {
  if (!value) return null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 80,
        fontWeight: "bold",
        color: "#fff",
        background: "rgba(0,0,0,0.4)",
        zIndex: 10,
      }}
    >
      {value}
    </div>
  );
}
