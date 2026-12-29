import mocks from "./mock/mocks.js";
const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export async function api(path, options) {
  if (USE_MOCK) {
    await new Promise(r => setTimeout(r, 200)); // pretend the network is slow
    return mocks[path.split("?")[0]];
  }
  const res = await fetch(`${BASE}${path}`, options);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}