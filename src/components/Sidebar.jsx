import { NavLink } from "react-router-dom";

import "../styles/sidebar.css";

export default function Sidebar() {
  return (
    <aside className="sidebar">

      <h2>GAC</h2>

      <nav>

        <NavLink to="/dashboard">
          Dashboard
        </NavLink>

        <NavLink to="/projetores">
          Projetores
        </NavLink>

        <NavLink to="/chaves">
          Chaves
        </NavLink>

        <NavLink to="/usuarios">
          Usuários
        </NavLink>

        <NavLink to="/relatorios">
          Relatórios
        </NavLink>

      </nav>

    </aside>
  );
}