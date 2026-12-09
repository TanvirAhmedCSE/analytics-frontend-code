export default function CodeInput({ value, onChange, disabled }) {
  return (
    <input
      className="code-input"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
      inputMode="numeric"
      autoComplete="one-time-code"
      placeholder="000000"
      maxLength={6}
      autoFocus
      disabled={disabled}
    />
  );
}
