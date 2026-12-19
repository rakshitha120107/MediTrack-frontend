import { from24Hour, to24Hour } from "../utils/time";

function TimeInput({ value, onChange }) {
  const current = from24Hour(value || "09:00");

  const update = (part) => {
    const next = { ...current, ...part };
    onChange(to24Hour(next.hour, next.minute, next.period));
  };

  return (
    <div style={{ display: "flex", gap: 8 }}>
      <select value={current.hour} onChange={(e) => update({ hour: e.target.value })}>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
          <option key={h} value={h}>{h}</option>
        ))}
      </select>

      <select value={current.minute} onChange={(e) => update({ minute: e.target.value })}>
        {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map((m) => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>

      <select value={current.period} onChange={(e) => update({ period: e.target.value })}>
        <option>AM</option>
        <option>PM</option>
      </select>
    </div>
  );
}

export default TimeInput;