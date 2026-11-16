import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { Center, Spinner } from "@chakra-ui/react";
import { useAuth } from "../context/AuthContext";

// route handler when auth is required for specific pages
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <Center py={20}><Spinner /></Center>;
  if (!user) return <Navigate to="/login" replace />; // redirect to login when not authenticated
  return children;
}