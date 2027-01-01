export function buildQuery(f) {
  const p = new URLSearchParams();
  if (f.waste_category) p.set("waste_category", f.waste_category);
  if (f.staff_experience) p.set("staff_experience", f.staff_experience);
  if (f.special_event !== "") p.set("special_event", f.special_event);
  if (f.start) p.set("start", f.start);
  if (f.end) p.set("end", f.end);
  const s = p.toString();
  return s ? `?${s}` : "";
}

export const NO_FILTERS = {
  waste_category: "",
  staff_experience: "",
  special_event: "",
  start: "",
  end: "",
};

export default function Filters({ meta, value, onChange }) {
  const set = (k, v) => onChange({ ...value, [k]: v });

  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
      <select
        value={value.waste_category}
        onChange={(e) => set("waste_category", e.target.value)}
      >
        <option value="">All categories</option>
        {meta.waste_categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <select
        value={value.staff_experience}
        onChange={(e) => set("staff_experience", e.target.value)}
      >
        <option value="">All staff levels</option>
        {meta.staff_levels.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <select
        value={value.special_event}
        onChange={(e) => set("special_event", e.target.value)}
      >
        <option value="">Any day</option>
        <option value="1">Special event</option>
        <option value="0">Normal day</option>
      </select>

      <input
        type="date"
        value={value.start}
        min={meta.date_min}
        max={meta.date_max}
        onChange={(e) => set("start", e.target.value)}
      />
      <input
        type="date"
        value={value.end}
        min={meta.date_min}
        max={meta.date_max}
        onChange={(e) => set("end", e.target.value)}
      />
    </div>
  );
}