import "../styles/navbar.css";

import { useContext } from "react";

import { AuthContext } from "../contexts/AuthContext";

import { useNavigate } from "react-router-dom";

export default function Navbar() {

  const { logout } = useContext(AuthContext);

  const navigate = useNavigate();

  function handleLogout() {

    logout();

    navigate("/");
  }

  return (
    <header className="navbar">

      <h1>
        GAC - Gestão de Ativos
      </h1>

      <button onClick={handleLogout}>
        Sair
      </button>

    </header>
  );
}