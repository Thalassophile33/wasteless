import { useState, useEffect } from "react";
import { api } from "../api";
import { useApi } from "../hooks/useApi";

export default function Predictions() {
  const info = useApi("/api/model-info");
  const [form, setForm] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Initialize form defaults once model-info loads
  useEffect(() => {
    if (!info.data) return;
    const defaults = {};
    const rawFeatures = info.data.inputs || info.data.features || [];
    const features =
      rawFeatures.length > 0
        ? rawFeatures
        : [
            { name: "meals_served", default: 200 },
            { name: "kitchen_staff", default: 10 },
            { name: "temperature_c", default: 24 },
            { name: "humidity_percent", default: 50 },
            { name: "day_of_week", default: 2 },
            { name: "special_event", default: 0 },
            { name: "past_waste_kg", default: 15 },
            { name: "staff_experience", default: "intermediate" },
            { name: "waste_category", default: "dairy" },
          ];
    features.forEach((f) => {
      const name = typeof f === "string" ? f : f.name;
      if (f.default !== undefined) {
        defaults[name] = f.default;
      } else if (f.options && f.options.length > 0) {
        defaults[name] = f.options[0];
      } else if (f.type === "select" || name === "waste_category" || name === "staff_experience") {
        defaults[name] = "";
      } else {
        defaults[name] = "";
      }
    });
    setForm(defaults);
  }, [info.data]);

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);

    try {
      // Convert numeric-looking strings to numbers for the API
      const payload = {};
      Object.entries(form).forEach(([k, v]) => {
        payload[k] = v !== "" && !isNaN(v) ? Number(v) : v;
      });

      const res = await api("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features: payload }),
      });
      setResult(res);
    } catch {
      setError("Prediction failed. Check your inputs or try again.");
    }
    setBusy(false);
  };

  if (info.loading) return <p>Loading model info...</p>;
  if (info.error) return <p>Could not load model information.</p>;

  const model = info.data || {};
  const defaultFeatures = [
    { name: "meals_served", label: "Meals served", type: "number", default: 200 },
    { name: "kitchen_staff", label: "Kitchen staff", type: "number", default: 10 },
    { name: "temperature_c", label: "Temperature (°C)", type: "number", default: 24 },
    { name: "humidity_percent", label: "Humidity (%)", type: "number", default: 50 },
    { name: "day_of_week", label: "Day of week (0–6)", type: "number", default: 2 },
    { name: "special_event", label: "Special event (0 or 1)", type: "number", default: 0 },
    { name: "past_waste_kg", label: "Past waste (kg)", type: "number", default: 15 },
    {
      name: "staff_experience",
      label: "Staff experience",
      options: ["beginner", "intermediate", "experienced"],
      default: "intermediate",
    },
    {
      name: "waste_category",
      label: "Waste category",
      options: ["dairy", "meat", "vegetables", "grains", "fruits"],
      default: "dairy",
    },
  ];
  const rawFeatures = model.inputs || model.features || [];
  const features = rawFeatures.length > 0 ? rawFeatures : defaultFeatures;

  return (
    <div>
      <h2>Waste Predictions</h2>
      {model.model_name && (
        <p style={{ color: "#555", fontSize: 14 }}>
          Model: <b>{model.model_name}</b>
          {model.metrics?.r2 !== undefined && ` | R²: ${model.metrics.r2}`}
          {model.metrics?.mae !== undefined && ` | MAE: ${model.metrics.mae}`}
        </p>
      )}

      <form
        onSubmit={submit}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 14,
          maxWidth: 760,
          marginTop: 16,
        }}
      >
        {features.map((f) => {
          const name = typeof f === "string" ? f : f.name;
          const label = typeof f === "string" ? name.replace(/_/g, " ") : f.label || name.replace(/_/g, " ");
          const options = f.options || null;

          return (
            <label key={name} style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 14 }}>
              <span style={{ fontWeight: 600 }}>{label}</span>
              {options ? (
                <select
                  value={form[name] ?? ""}
                  onChange={(e) => set(name, e.target.value)}
                  required
                  style={{ padding: 6 }}
                >
                  {options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={f.type === "number" || f.type === "int" || f.type === "float" ? "number" : "text"}
                  step="any"
                  value={form[name] ?? ""}
                  onChange={(e) => set(name, e.target.value)}
                  required
                  style={{ padding: 6 }}
                />
              )}
            </label>
          );
        })}

        <div style={{ gridColumn: "1 / -1", marginTop: 6 }}>
          <button type="submit" disabled={busy} style={{ padding: "8px 18px", cursor: "pointer" }}>
            {busy ? "Predicting..." : "Predict Waste"}
          </button>
        </div>
      </form>

      {error && <p style={{ color: "crimson", marginTop: 14 }}>{error}</p>}

      {result && (
        <div
          style={{
            marginTop: 20,
            padding: 16,
            border: "1px solid #1E7A4C",
            borderRadius: 8,
            background: "#f2f9f5",
            maxWidth: 360,
          }}
        >
          <div style={{ fontSize: 13, color: "#555" }}>Predicted food waste</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#1E7A4C" }}>
            {result.predicted_waste ?? result.prediction ?? result.value} kg
          </div>
        </div>
      )}
    </div>
  );
}