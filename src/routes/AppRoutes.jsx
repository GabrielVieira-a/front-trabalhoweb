import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Projetores from "../pages/Projetores";
import Chaves from "../pages/Chaves";
import Usuarios from "../pages/Usuarios";
import Relatorios from "../pages/Relatorios";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ProtectedRoute from "../components/ProtectedRoute";

function Layout({ children }) {
  return (
    <div className="layout">

      <Sidebar />

      <div className="content">

        <Navbar />

        {children}

      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/projetores"
          element={
            <ProtectedRoute>
              <Layout>
                <Projetores />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/chaves"
          element={
            <ProtectedRoute>
              <Layout>
                <Chaves />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/usuarios"
          element={
            <ProtectedRoute>
              <Layout>
                <Usuarios />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/relatorios"
          element={
            <ProtectedRoute>
              <Layout>
                <Relatorios />
              </Layout>
            </ProtectedRoute>
          }
        />

      </Routes>

    </BrowserRouter>
  );
}