import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Requirements from "./pages/Requirements";
import Roadmap from "./pages/Roadmap";
import Prioritize from "./pages/Prioritize";
import Tasks from "./pages/Tasks";
import Team from "./pages/Team";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/requirements" element={<Requirements />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/prioritize" element={<Prioritize />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/team" element={<Team />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
