import { useApi } from "../hooks/useApi";

export default function Explore() {
  const { data, error, loading } = useApi("/api/records?page=1&page_size=15");
  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error.message}</p>;
  return (
    <>
      <h2>Explore Data</h2>
      <table border="1" cellPadding="6">
        <thead>
          <tr><th>Date</th><th>Meals</th><th>Category</th><th>Waste (kg)</th></tr>
        </thead>
        <tbody>
          {data.rows.map(r => (
            <tr key={r.date}>
              <td>{r.date}</td><td>{r.meals_served}</td>
              <td>{r.waste_category}</td><td>{r.food_waste_kg}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}