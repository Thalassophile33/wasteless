import { useApi } from "../hooks/useApi";

export default function Predictions() {
  const { data, error, loading } = useApi("/api/model-info");
  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error.message}</p>;
  return (
    <>
      <h2>Predictions</h2>
      <ul>{data.inputs.map(i => <li key={i.name}>{i.name}</li>)}</ul>
    </>
  );
}