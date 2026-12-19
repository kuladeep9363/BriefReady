import React from "react";
import AppRoutes from "./routes/AppRoutes";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { user } = useAuth();

  console.log("Current user:", user);

  return <AppRoutes />;
}