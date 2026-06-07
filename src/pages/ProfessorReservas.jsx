import { useState, useEffect, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../contexts/AuthContext";

export default function ProfessorReservas() {
  const { user } = useContext(AuthContext);
  const [ativosDisponiveis, setAtivosDisponiveis] = useState([]);
  const [minhasReservas, setMinhasReservas] = useState([]);
  const [historico, setHistorico] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [finalidade, setFinalidade] = useState("");
  const [reservaSucesso, setReservaSucesso] = useState(null);

  async function carregarDados() {
    if (!user) return;
    try {
      setLoading(true);
      const [resAtivos, resMovs] = await Promise.all([
        api.get("/ativos").catch(() => ({ data: [] })),
        api.get(`/movimentacoes?professorMatricula=${user.matricula}`).catch(() => ({ data: [] }))
      ]);

      const ativos = resAtivos.data || [];
      const movs = resMovs.data || [];

      // Filtra ativos disponíveis
      setAtivosDisponiveis(ativos.filter((a) => a.status === "Disponível"));

      // Filtra minhas reservas ativas
      const reservasAtivas = ativos
        .filter((a) => a.status === "Reservado" && a.matriculaReservada === user.matricula)
        .map((a) => {
          const mov = movs.find((m) => m.tipoOperacao === "RESERVA" && !m.dataHoraDevolucao && (m.ativoId === a.id || m.ativo?.id === a.id));
          return {
            ...a,
            codigoConfirmacao: mov?.codigoConfirmacao || "----",
            movId: mov?.id
          };
        });

      setMinhasReservas(reservasAtivas);
      setHistorico(movs);
    } catch (error) {
      console.error("Erro ao carregar dados do professor:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, [user]);

  async function reservarAtivo(ativoId) {
    if (!finalidade) {
      alert("Por favor, informe a finalidade acadêmica da reserva");
      return;
    }

    try {
      const payload = {
        ativoId,
        professorMatricula: user.matricula,
        finalidadeAcademica: finalidade
      };

      const response = await api.post("/reservas", payload);
      const data = response.data;
      const codigo = data.codigoConfirmacao || "MOCK_CODE";
      
      setReservaSucesso(codigo);
      setFinalidade("");
      alert(`Reserva efetuada com sucesso! Código de Confirmação: ${codigo}`);
      carregarDados();
    } catch (error) {
      console.error("Erro ao efetuar reserva:", error);
      alert(error.response?.data?.message || "Erro ao efetuar reserva. Verifique suas pendências ou limites (RN02/RN05).");
    }
  }

  async function cancelarReserva(movId, ativoId) {
    const confirmar = confirm("Deseja realmente cancelar esta reserva?");
    if (!confirmar) return;

    try {
      if (movId) {
        await api.delete(`/reservas/${movId}`);
      } else {
        await api.delete(`/reservas/ativo/${ativoId}`);
      }
      alert("Reserva cancelada com sucesso!");
      carregarDados();
    } catch (error) {
      console.error("Erro ao cancelar reserva:", error);
      alert(error.response?.data?.message || "Erro ao cancelar reserva");
    }
  }

  const ativosFiltrados = ativosDisponiveis.filter((item) => {
    const termo = filtro.toLowerCase();
    if (item.tipo === "PROJETOR") {
      return (
        item.patrimonio?.toLowerCase().includes(termo) ||
        item.marca?.toLowerCase().includes(termo) ||
        item.modelo?.toLowerCase().includes(termo)
      );
    } else {
      return (
        item.sala?.toLowerCase().includes(termo) ||
        item.bloco?.toLowerCase().includes(termo)
      );
    }
  });

  return (
    <div className="page" style={{ padding: "20px" }}>
      <div className="page-header" style={{ marginBottom: "30px" }}>
        <h1 style={{ color: "#0d3b66" }}>Área do Professor</h1>
        <p style={{ color: "#64748b" }}>Solicite reservas de chaves e projetores e consulte suas pendências.</p>
      </div>

      {reservaSucesso && (
        <div style={{
          backgroundColor: "#fef3c7",
          border: "2px dashed #d97706",
          padding: "20px",
          borderRadius: "8px",
          marginBottom: "30px",
          textAlign: "center"
        }}>
          <h3 style={{ color: "#b45309", marginBottom: "5px" }}>Reserva Realizada!</h3>
          <p style={{ fontSize: "1rem", color: "#78350f" }}>Apresente o seguinte código de confirmação na secretaria para retirar o item:</p>
          <div style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#d97706", letterSpacing: "5px", margin: "15px 0" }}>
            {reservaSucesso}
          </div>
          <button
            onClick={() => setReservaSucesso(null)}
            style={{ padding: "8px 16px", backgroundColor: "#d97706", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
          >
            Ok, entendi
          </button>
        </div>
      )}

      {/* MINHAS RESERVAS ATIVAS */}
      <div style={{ marginBottom: "40px" }}>
        <h2 style={{ color: "#0d3b66", borderBottom: "2px solid #e2e8f0", paddingBottom: "10px", marginBottom: "15px" }}>
          Minhas Reservas Ativas
        </h2>
        {minhasReservas.length === 0 ? (
          <p style={{ color: "#64748b" }}>Você não possui nenhuma reserva pendente de retirada.</p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
            {minhasReservas.map((item) => (
              <div key={item.id} style={{
                backgroundColor: "white",
                padding: "20px",
                borderRadius: "8px",
                boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
                border: "1px solid #e2e8f0",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between"
              }}>
                <div>
                  <h3 style={{ color: "#0d3b66", marginBottom: "10px" }}>
                    {item.tipo === "PROJETOR" ? `Projetor ${item.marca} ${item.modelo}` : `Chave Sala ${item.sala}`}
                  </h3>
                  <p style={{ fontSize: "0.9rem", color: "#64748b", marginBottom: "8px" }}>
                    {item.tipo === "PROJETOR" ? `Patrimônio: ${item.patrimonio}` : `Bloco: ${item.bloco}`}
                  </p>
                  <div style={{
                    backgroundColor: "#f0fdf4",
                    padding: "10px",
                    borderRadius: "6px",
                    textAlign: "center",
                    border: "1px solid #bbf7d0",
                    margin: "15px 0"
                  }}>
                    <span style={{ fontSize: "0.8rem", color: "#166534", display: "block" }}>CÓDIGO DE CONFIRMAÇÃO</span>
                    <strong style={{ fontSize: "1.4rem", color: "#15803d", letterSpacing: "2px" }}>{item.codigoConfirmacao}</strong>
                  </div>
                </div>
                <button
                  onClick={() => cancelarReserva(item.movId, item.id)}
                  style={{
                    backgroundColor: "#ef4444",
                    color: "white",
                    border: "none",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    cursor: "pointer",
                    transition: "0.2s"
                  }}
                >
                  Cancelar Reserva
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* NOVA RESERVA */}
      <div style={{ marginBottom: "40px" }}>
        <h2 style={{ color: "#0d3b66", borderBottom: "2px solid #e2e8f0", paddingBottom: "10px", marginBottom: "15px" }}>
          Solicitar Nova Reserva
        </h2>

        <div style={{ display: "flex", gap: "15px", marginBottom: "20px", flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Pesquisar ativos disponíveis (sala, bloco, marca, modelo...)"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            style={{
              flex: 1,
              padding: "12px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              minWidth: "250px"
            }}
          />
          <input
            type="text"
            placeholder="Finalidade Acadêmica (Ex: Aula de Computação)"
            value={finalidade}
            onChange={(e) => setFinalidade(e.target.value)}
            style={{
              flex: 1,
              padding: "12px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              minWidth: "250px"
            }}
          />
        </div>

        {loading ? (
          <p>Carregando ativos...</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
            <thead>
              <tr style={{ backgroundColor: "#f8fafc", textAlign: "left" }}>
                <th style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>Tipo</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>Identificação / Detalhes</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>Localização / Série</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>Ação</th>
              </tr>
            </thead>
            <tbody>
              {ativosFiltrados.map((item) => (
                <tr key={item.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                  <td style={{ padding: "12px" }}>
                    <strong style={{ color: item.tipo === "PROJETOR" ? "#3b82f6" : "#10b981" }}>
                      {item.tipo}
                    </strong>
                  </td>
                  <td style={{ padding: "12px" }}>
                    {item.tipo === "PROJETOR" ? (
                      <div>{item.marca} - {item.modelo} <br/><span style={{ fontSize: "0.8rem", color: "#64748b" }}>Patrimônio: {item.patrimonio}</span></div>
                    ) : (
                      `Sala ${item.sala}`
                    )}
                  </td>
                  <td style={{ padding: "12px" }}>
                    {item.tipo === "PROJETOR" ? (
                      `Nº Série: ${item.numeroSerie || "N/A"}`
                    ) : (
                      `Bloco ${item.bloco} ${item.ehReserva ? "(Cópia Reserva)" : ""}`
                    )}
                  </td>
                  <td style={{ padding: "12px" }}>
                    <button
                      onClick={() => reservarAtivo(item.id)}
                      style={{
                        backgroundColor: "#0d3b66",
                        color: "white",
                        border: "none",
                        padding: "8px 16px",
                        borderRadius: "6px",
                        cursor: "pointer"
                      }}
                    >
                      Reservar
                    </button>
                  </td>
                </tr>
              ))}
              {ativosFiltrados.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", padding: "20px", color: "#64748b" }}>
                    Nenhum ativo disponível encontrado para reserva.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* HISTÓRICO E PENDÊNCIAS */}
      <div>
        <h2 style={{ color: "#0d3b66", borderBottom: "2px solid #e2e8f0", paddingBottom: "10px", marginBottom: "15px" }}>
          Histórico de Movimentações & Pendências
        </h2>
        {historico.length === 0 ? (
          <p style={{ color: "#64748b" }}>Você não possui histórico de movimentação registrado.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#f8fafc", textAlign: "left" }}>
                <th style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>Operação</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>Ativo</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>Finalidade</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>Data Saída</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>Data Devolução</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {historico.map((item) => (
                <tr key={item.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                  <td style={{ padding: "12px" }}>
                    <span className={`operacao-tag ${item.tipoOperacao?.toLowerCase() || ""}`}>
                      {item.tipoOperacao}
                    </span>
                  </td>
                  <td style={{ padding: "12px" }}>
                    {item.ativo ? (
                      item.ativo.tipo === "PROJETOR" ? (
                        `Projetor ${item.ativo.marca} (${item.ativo.patrimonio})`
                      ) : (
                        `Chave Sala ${item.ativo.sala} (${item.ativo.bloco})`
                      )
                    ) : (
                      `Ativo ID: ${item.ativoId || "N/A"}`
                    )}
                  </td>
                  <td style={{ padding: "12px" }}>{item.finalidadeAcademica || "N/A"}</td>
                  <td style={{ padding: "12px" }}>{item.dataHoraSaida ? new Date(item.dataHoraSaida).toLocaleString() : "N/A"}</td>
                  <td style={{ padding: "12px" }}>
                    {item.dataHoraDevolucao ? new Date(item.dataHoraDevolucao).toLocaleString() : (item.tipoOperacao === "EMPRESTIMO" ? "Em Aberto" : "Expirada/Liberada")}
                  </td>
                  <td style={{ padding: "12px" }}>
                    <span style={{
                      fontWeight: "bold",
                      color: item.status === "PENDENTE" || (item.tipoOperacao === "EMPRESTIMO" && !item.dataHoraDevolucao && item.atrasado) ? "#ef4444" : "#10b981"
                    }}>
                      {item.status === "PENDENTE" || (item.tipoOperacao === "EMPRESTIMO" && !item.dataHoraDevolucao && item.atrasado) ? "PENDENTE" : "Regular"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
