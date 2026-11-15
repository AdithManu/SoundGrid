import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import React from "react";
import Navbar from "./components/Navbar";
import SongLibrary from "./pages/SongLibrary";
import Playlists from "./pages/Playlists";

function App() {
  return (
    <div>
      {/* ROuter handler */}
      <BrowserRouter> 
        <Navbar />
        <Routes>
          <Route path="/library" element={<SongLibrary />} />
          <Route path="/playlists" element={<Playlists />} />
          <Route path="*" element={<Navigate to="/library" replace />} /> {/* Navigate to song library if on home (/ page) */}
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
