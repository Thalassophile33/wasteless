import { useApi } from "../hooks/useApi";

export default function Overview() {
  const { data, error, loading } = useApi("/api/summary");
  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error.message}</p>;
  return (
    <>
      <h2>Overview</h2>
      <p>Total waste: {data.total_waste} kg</p>
      <p>Average waste: {data.avg_waste} kg</p>
      <p>Records: {data.records}</p>
      <p>Average waste per meal: {data.avg_waste_per_meal} kg</p>
    </>
  );
}