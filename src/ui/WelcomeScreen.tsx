export default function WelcomeScreen({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="welcome-overlay">
      <h1>🎂 Una sorpresa te espera...</h1>
      <button onClick={onEnter}>Entrar a tu habitación ✨</button>
    </div>
  );
}