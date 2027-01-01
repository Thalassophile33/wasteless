import { useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { useApi } from "../hooks/useApi";
import Filters, { buildQuery, NO_FILTERS } from "../components/Filters";

const Kpi = ({ label, value }) => (
  <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, minWidth: 150 }}>
    <div style={{ fontSize: 12, color: "#666" }}>{label}</div>
    <div style={{ fontSize: 26, fontWeight: 700 }}>{value}</div>
  </div>
);

export default function Overview() {
  const [f, setF] = useState(NO_FILTERS);
  const q = buildQuery(f);
  const meta = useApi("/api/meta");
  const sum = useApi(`/api/summary${q}`);
  const cats = useApi(`/api/waste-by-category${q}`);
  const trend = useApi(`/api/trend${q}`);

  if (meta.loading) return <p>Loading...</p>;
  if (meta.error) return <p>Could not reach the server.</p>;

  return (
    <div>
      <h2>Overview</h2>
      <Filters meta={meta.data} value={f} onChange={setF} />

      {sum.data && (
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Kpi label="Total waste (kg)" value={sum.data.total_waste} />
          <Kpi label="Average per record (kg)" value={sum.data.avg_waste} />
          <Kpi label="Records" value={sum.data.records} />
          <Kpi label="Waste per meal (kg)" value={sum.data.avg_waste_per_meal} />
        </div>
      )}

      <h3>Waste by category</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={cats.data || []}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="category" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="total_waste" fill="#1E7A4C" />
        </BarChart>
      </ResponsiveContainer>

      <h3>Monthly trend</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={trend.data || []}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="period" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="total_waste" stroke="#1F5FA8" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}