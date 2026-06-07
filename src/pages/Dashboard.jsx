import "../styles/dashboard.css";
import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    disponiveis: 0,
    reservados: 0,
    emprestados: 0,
    manutencao: 0,
    totalAtivos: 0,
    totalUsuarios: 0
  });

  const [profStats, setProfStats] = useState({
    reservasAtivas: 0,
    emprestimosAberto: 0,
    pendencias: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);
        if (user?.role === "PROFESSOR") {
          // Professor stats
          const [resMovs, resAtivos] = await Promise.all([
            api.get(`/movimentacoes?professorMatricula=${user.matricula}`).catch(() => ({ data: [] })),
            api.get(`/ativos`).catch(() => ({ data: [] }))
          ]);

          const movs = resMovs.data || [];
          const ativos = resAtivos.data || [];

          // Reservas ativas do professor (status Reservado no ativo e matriculaReservada == user.matricula)
          const reservas = ativos.filter(a => a.status === "Reservado" && a.matriculaReservada === user.matricula).length;

          // Empréstimos em aberto
          const emprestimos = movs.filter(m => m.tipoOperacao === "EMPRESTIMO" && !m.dataHoraDevolucao).length;

          // Pendências
          const pendencias = movs.filter(m => m.status === "PENDENTE" || (m.tipoOperacao === "EMPRESTIMO" && !m.dataHoraDevolucao && m.atrasado)).length;

          setProfStats({
            reservasAtivas: reservas,
            emprestimosAberto: emprestimos,
            pendencias: pendencias
          });
        } else {
          // Atendente/Admin stats
          const [resAtivos, resUsuarios] = await Promise.all([
            api.get("/ativos").catch(() => ({ data: [] })),
            api.get("/usuarios").catch(() => ({ data: [] }))
          ]);

          const ativos = resAtivos.data || [];
          const usuarios = resUsuarios.data || [];

          const disponiveis = ativos.filter(a => a.status === "Disponível").length;
          const reservados = ativos.filter(a => a.status === "Reservado").length;
          const emprestados = ativos.filter(a => a.status === "Emprestado").length;
          const manutencao = ativos.filter(a => a.status === "Em Manutenção").length;

          setStats({
            disponiveis,
            reservados,
            emprestados,
            manutencao,
            totalAtivos: ativos.length,
            totalUsuarios: usuarios.length
          });
        }
      } catch (error) {
        console.error("Erro ao carregar dados do dashboard:", error);
      } finally {
        setLoading(false);
      }
    }
    if (user) {
      loadStats();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="dashboard" style={{ padding: "40px", textAlign: "center" }}>
        <h1>Carregando...</h1>
      </div>
    );
  }

  const isProf = user?.role === "PROFESSOR";

  return (
    <div className="dashboard">
      <h1>Dashboard - Olá, {user?.nome}</h1>
      <p style={{ color: "#64748b", margin: "10px 0 30px 0" }}>
        Você está logado como: <strong style={{ color: "#0d3b66" }}>{user?.role}</strong>
      </p>

      {isProf ? (
        <div className="dashboard-content">
          <div className="cards">
            <div className="card yellow">
              <h2>Reservas Ativas</h2>
              <span>{profStats.reservasAtivas}</span>
            </div>

            <div className="card blue">
              <h2>Empréstimos Ativos</h2>
              <span>{profStats.emprestimosAberto}</span>
            </div>

            <div className="card red">
              <h2>Pendências</h2>
              <span style={{ color: profStats.pendencias > 0 ? "#ef4444" : "#0d3b66" }}>
                {profStats.pendencias}
              </span>
            </div>
          </div>

          <div className="shortcuts-section" style={{ marginTop: "40px" }}>
            <h2 style={{ fontSize: "1.5rem", color: "#0d3b66", marginBottom: "15px" }}>Ações Rápidas</h2>
            <div className="shortcut-buttons" style={{ display: "flex", gap: "15px" }}>
              <Link to="/reservar" className="btn-shortcut">
                Reservar Novo Ativo
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="dashboard-content">
          <div className="cards">
            <div className="card green">
              <h2>Disponíveis</h2>
              <span style={{ color: "#10b981" }}>{stats.disponiveis}</span>
            </div>

            <div className="card yellow">
              <h2>Reservados</h2>
              <span style={{ color: "#f59e0b" }}>{stats.reservados}</span>
            </div>

            <div className="card blue">
              <h2>Emprestados</h2>
              <span style={{ color: "#3b82f6" }}>{stats.emprestados}</span>
            </div>

            <div className="card red">
              <h2>Em Manutenção</h2>
              <span style={{ color: "#ef4444" }}>{stats.manutencao}</span>
            </div>
          </div>

          <div className="shortcuts-section" style={{ marginTop: "40px" }}>
            <h2 style={{ fontSize: "1.5rem", color: "#0d3b66", marginBottom: "15px" }}>Ações Rápidas</h2>
            <div className="shortcut-buttons" style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
              <Link to="/movimentacoes" className="btn-shortcut">
                Registrar Empréstimo / Devolução
              </Link>
              <Link to="/projetores" className="btn-shortcut">
                Gerenciar Projetores
              </Link>
              <Link to="/chaves" className="btn-shortcut">
                Gerenciar Chaves
              </Link>
              <Link to="/usuarios" className="btn-shortcut">
                Cadastrar Usuários
              </Link>
              <Link to="/manutencao" className="btn-shortcut">
                Manutenção de Ativos
              </Link>
              <Link to="/relatorios" className="btn-shortcut">
                Visualizar Relatórios
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}