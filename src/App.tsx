import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import SongLibrary from "./pages/SongLibrary";
import { Toaster } from "./components/ui/toaster";
import Playlists from "./pages/Playlists";
import { AuthProvider } from "./context/AuthContext"; // auth global context
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import Events from "./pages/Events";

function App() {
  return (
    <div>
      {/* ROuter handler */}
      <BrowserRouter> 
        <AuthProvider>
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/library" element={<ProtectedRoute><SongLibrary /></ProtectedRoute>} />
            <Route path="/playlists" element={<ProtectedRoute><Playlists /></ProtectedRoute>} />
            <Route path="/events" element={<ProtectedRoute><Events /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/library" replace />} /> {/* Navigate to song library if on home (/ page) */}
          </Routes>
          <Toaster />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
