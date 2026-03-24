import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import Home from "@/pages/Home";
import Watch from "@/pages/Watch";
import Upload from "@/pages/Upload";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Channel from "@/pages/Channel";
import NotFound from "@/pages/NotFound";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes wrapped in the main layout */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/watch/:videoId" element={<Watch />} />
          <Route path="/channel/:channelId" element={<Channel />} />
        </Route>

        {/* Auth pages — no sidebar/navbar */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected — require login */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/upload" element={<Upload />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
