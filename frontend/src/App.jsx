import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Overview from "./pages/Overview";
import Explore from "./pages/Explore";
import Insights from "./pages/Insights";
import Predictions from "./pages/Predictions";
import Assistant from "./pages/Assistant";
import About from "./pages/About";

export default function App() {
  const links = [["/", "Overview"], ["/explore", "Explore Data"], ["/insights", "EDA & Insights"],
                 ["/predict", "Predictions"], ["/assistant", "AI Assistant"], ["/about", "About"]];
  return (
    <BrowserRouter>
      <nav style={{ display: "flex", gap: 16, padding: 12, background: "#1E7A4C" }}>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} style={{ color: "white" }}>{label}</NavLink>
        ))}
      </nav>
      <main style={{ padding: 20 }}>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/predict" element={<Predictions />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}