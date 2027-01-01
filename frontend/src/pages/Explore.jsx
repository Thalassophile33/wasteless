import { useState } from "react";
import { useApi } from "../hooks/useApi";
import Filters, { buildQuery, NO_FILTERS } from "../components/Filters";

export default function Explore() {
  const [f, setF] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date");
  const [order, setOrder] = useState("desc");

  const meta = useApi("/api/meta");

  const qBase = buildQuery(f);
  const params = new URLSearchParams(qBase.replace(/^\?/, ""));
  params.set("page", page);
  params.set("page_size", 15);
  params.set("sort", sort);
  params.set("order", order);
  if (search.trim()) params.set("search", search.trim());

  const rec = useApi(`/api/records?${params.toString()}`);

  const toggleSort = (col) => {
    if (sort === col) {
      setOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSort(col);
      setOrder("asc");
    }
    setPage(1);
  };

  const onFilterChange = (next) => {
    setF(next);
    setPage(1);
  };

  if (meta.loading) return <p>Loading...</p>;
  if (meta.error) return <p>Could not reach the server.</p>;

  const rows = rec.data?.rows || rec.data?.data || rec.data?.items || rec.data?.records || [];
  const total = rec.data?.total ?? rows.length;
  const pageSize = rec.data?.page_size || 15;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const cols = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <div>
      <h2>Explore Data</h2>
      <Filters meta={meta.data} value={f} onChange={onFilterChange} />

      <div style={{ marginBottom: 12, display: "flex", gap: 8, alignItems: "center" }}>
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search records..."
          style={{ width: 260, padding: "4px 8px" }}
        />
        <span style={{ fontSize: 13, color: "#666" }}>{total} records</span>
      </div>

      {rec.loading && <p>Loading rows...</p>}
      {rec.error && <p>Could not load records.</p>}

      {!rec.loading && rows.length === 0 && <p>No records match your filters.</p>}

      {rows.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ background: "#f4f6f5", textAlign: "left" }}>
                {cols.map((c) => (
                  <th
                    key={c}
                    onClick={() => toggleSort(c)}
                    style={{
                      padding: "8px 10px",
                      borderBottom: "2px solid #ddd",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {c} {sort === c ? (order === "asc" ? "▲" : "▼") : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #eee" }}>
                  {cols.map((c) => (
                    <td key={c} style={{ padding: "6px 10px", whiteSpace: "nowrap" }}>
                      {String(row[c] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop: 14, display: "flex", gap: 10, alignItems: "center" }}>
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
          Previous
        </button>
        <span style={{ fontSize: 13 }}>
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}