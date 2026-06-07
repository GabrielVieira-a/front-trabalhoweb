import { useState, useEffect } from "react";
import api from "../services/api";

export default function Movimentacoes() {
  const [activeTab, setActiveTab] = useState("emprestimo");
  const [loading, setLoading] = useState(false);

  // --- ABA EMPRÉSTIMO STATE ---
  const [empMatricula, setEmpMatricula] = useState("");
  const [reservasProfessor, setReservasProfessor] = useState([]);
  const [reservaSelecionada, setReservaSelecionada] = useState(null);
  const [codigoConfirmacao, setCodigoConfirmacao] = useState("");
  const [acessoriosSelecionados, setAcessoriosSelecionados] = useState({
    controleRemoto: false,
    caboHdmi: false,
    caboPower: false
  });
  const [salaUso, setSalaUso] = useState("");

  // --- ABA DEVOLUÇÃO STATE ---
  const [devBusca, setDevBusca] = useState("");
  const [emprestimoAtivo, setEmprestimoAtivo] = useState(null);
  const [acessoriosDevolvidos, setAcessoriosDevolvidos] = useState({});
  const [marcarDefeito, setMarcarDefeito] = useState(false);
  const [descricaoDefeito, setDescricaoDefeito] = useState("");

  // --- ABA TROCA STATE ---
  const [todosEmprestimos, setTodosEmprestimos] = useState([]);
  const [emprestimoTroca, setEmprestimoTroca] = useState(null);
  const [defeitoTroca, setDefeitoTroca] = useState("");
  const [ativosDisponiveisSub, setAtivosDisponiveisSub] = useState([]);
  const [ativoSubstituto, setAtivoSubstituto] = useState("");

  // --- FUNÇÕES AUXILIARES ---
  async function buscarReservas() {
    if (!empMatricula) return;
    try {
      setLoading(true);
      const response = await api.get("/ativos");
      const ativos = response.data || [];
      const reservados = ativos.filter(
        (a) => a.status === "Reservado" && a.matriculaReservada === empMatricula
      );
      setReservasProfessor(reservados);
      setReservaSelecionada(null);
      if (reservados.length === 0) {
        alert("Nenhuma reserva encontrada para a matrícula informada.");
      }
    } catch (error) {
      console.error("Erro ao carregar reservas:", error);
    } finally {
      setLoading(false);
    }
  }

  async function confirmarEmprestimo() {
    if (!reservaSelecionada) {
      alert("Selecione uma reserva.");
      return;
    }
    if (!codigoConfirmacao || codigoConfirmacao.length !== 4) {
      alert("Informe o código de confirmação de 4 dígitos (RN12).");
      return;
    }

    const acessorios = Object.keys(acessoriosSelecionados).filter(
      (k) => acessoriosSelecionados[k]
    );

    const payload = {
      ativoId: reservaSelecionada.id,
      professorMatricula: empMatricula,
      codigoConfirmacao,
      acessoriosEmprestados: acessorios,
      sala: salaUso
    };

    try {
      await api.post("/movimentacoes/emprestimo", payload);
      alert("Empréstimo registrado com sucesso!");
      setEmpMatricula("");
      setReservasProfessor([]);
      setReservaSelecionada(null);
      setCodigoConfirmacao("");
      setSalaUso("");
      setAcessoriosSelecionados({ controleRemoto: false, caboHdmi: false, caboPower: false });
    } catch (error) {
      console.error("Erro ao registrar empréstimo:", error);
      alert(error.response?.data?.message || "Erro ao registrar empréstimo. Verifique se o código é válido (RN12).");
    }
  }

  async function buscarEmprestimo() {
    if (!devBusca) return;
    try {
      setLoading(true);
      const response = await api.get("/movimentacoes");
      const movs = response.data || [];
      const emprestimo = movs.find(
        (m) =>
          m.tipoOperacao === "EMPRESTIMO" &&
          !m.dataHoraDevolucao &&
          (m.professorMatricula === devBusca || m.ativo?.patrimonio === devBusca || m.ativoId === Number(devBusca))
      );

      if (emprestimo) {
        setEmprestimoAtivo(emprestimo);
        const accs = {};
        (emprestimo.acessoriosEmprestados || []).forEach((acc) => {
          accs[acc] = true;
        });
        setAcessoriosDevolvidos(accs);
        setMarcarDefeito(false);
        setDescricaoDefeito("");
      } else {
        setEmprestimoAtivo(null);
        alert("Nenhum empréstimo ativo encontrado para essa busca.");
      }
    } catch (error) {
      console.error("Erro ao buscar empréstimo:", error);
    } finally {
      setLoading(false);
    }
  }

  async function confirmarDevolucao() {
    if (!emprestimoAtivo) return;
    if (marcarDefeito && !descricaoDefeito) {
      alert("A descrição do defeito é obrigatória em caso de avaria (RN06).");
      return;
    }

    const payload = {
      movimentacaoId: emprestimoAtivo.id,
      acessoriosDevolvidos: Object.keys(acessoriosDevolvidos).filter(
        (k) => acessoriosDevolvidos[k]
      ),
      comDefeito: marcarDefeito,
      descricaoDefeito: marcarDefeito ? descricaoDefeito : ""
    };

    try {
      await api.post("/movimentacoes/devolucao", payload);
      alert("Devolução registrada com sucesso!");
      setEmprestimoAtivo(null);
      setDevBusca("");
    } catch (error) {
      console.error("Erro ao registrar devolução:", error);
      alert(error.response?.data?.message || "Erro ao registrar devolução.");
    }
  }

  async function carregarDadosTroca() {
    try {
      setLoading(true);
      const [resMovs, resAtivos] = await Promise.all([
        api.get("/movimentacoes"),
        api.get("/ativos")
      ]);

      const movs = resMovs.data || [];
      const ativos = resAtivos.data || [];

      setTodosEmprestimos(movs.filter((m) => m.tipoOperacao === "EMPRESTIMO" && !m.dataHoraDevolucao));
      setAtivosDisponiveisSub(ativos.filter((a) => a.status === "Disponível"));
    } catch (error) {
      console.error("Erro ao carregar dados de troca:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (activeTab === "troca") {
      carregarDadosTroca();
      setEmprestimoTroca(null);
      setDefeitoTroca("");
      setAtivoSubstituto("");
    }
  }, [activeTab]);

  async function confirmarTroca() {
    if (!emprestimoTroca) {
      alert("Selecione o empréstimo a ser trocado.");
      return;
    }
    if (!defeitoTroca) {
      alert("A descrição do defeito é obrigatória para troca por defeito (RN06).");
      return;
    }
    if (!ativoSubstituto) {
      alert("Selecione um ativo substituto disponível.");
      return;
    }

    const payload = {
      movimentacaoId: emprestimoTroca.id,
      descricaoDefeito: defeitoTroca,
      substitutoId: ativoSubstituto
    };

    try {
      await api.post("/movimentacoes/troca", payload);
      alert("Troca por defeito realizada com sucesso!");
      carregarDadosTroca();
      setEmprestimoTroca(null);
      setDefeitoTroca("");
      setAtivoSubstituto("");
    } catch (error) {
      console.error("Erro ao realizar troca:", error);
      alert(error.response?.data?.message || "Erro ao realizar troca por defeito.");
    }
  }

  return (
    <div className="page" style={{ padding: "20px" }}>
      <div className="page-header" style={{ marginBottom: "30px" }}>
        <h1 style={{ color: "#0d3b66" }}>Movimentações Patrimoniais</h1>
        <p style={{ color: "#64748b" }}>Retiradas de reservas, devoluções e trocas por avaria.</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "10px", borderBottom: "2px solid #e2e8f0", marginBottom: "25px" }}>
        <button
          onClick={() => setActiveTab("emprestimo")}
          style={{
            padding: "10px 20px",
            border: "none",
            backgroundColor: "transparent",
            borderBottom: activeTab === "emprestimo" ? "3px solid #0d3b66" : "none",
            fontWeight: activeTab === "emprestimo" ? "bold" : "normal",
            color: activeTab === "emprestimo" ? "#0d3b66" : "#64748b",
            cursor: "pointer"
          }}
        >
          Retirada / Empréstimo
        </button>
        <button
          onClick={() => setActiveTab("devolucao")}
          style={{
            padding: "10px 20px",
            border: "none",
            backgroundColor: "transparent",
            borderBottom: activeTab === "devolucao" ? "3px solid #0d3b66" : "none",
            fontWeight: activeTab === "devolucao" ? "bold" : "normal",
            color: activeTab === "devolucao" ? "#0d3b66" : "#64748b",
            cursor: "pointer"
          }}
        >
          Devolução / Retorno
        </button>
        <button
          onClick={() => setActiveTab("troca")}
          style={{
            padding: "10px 20px",
            border: "none",
            backgroundColor: "transparent",
            borderBottom: activeTab === "troca" ? "3px solid #0d3b66" : "none",
            fontWeight: activeTab === "troca" ? "bold" : "normal",
            color: activeTab === "troca" ? "#0d3b66" : "#64748b",
            cursor: "pointer"
          }}
        >
          Troca por Defeito
        </button>
      </div>

      {/* TAB CONTENT: EMPRÉSTIMO */}
      {activeTab === "emprestimo" && (
        <div className="tab-content" style={{ maxWidth: "600px" }}>
          <h2 style={{ color: "#0d3b66", marginBottom: "20px" }}>Realizar Empréstimo</h2>
          <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
            <input
              type="text"
              placeholder="Matrícula do Professor"
              value={empMatricula}
              onChange={(e) => setEmpMatricula(e.target.value)}
              style={{ flex: 1, padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
            />
            <button
              onClick={buscarReservas}
              style={{
                backgroundColor: "#0d3b66",
                color: "white",
                border: "none",
                padding: "10px 20px",
                borderRadius: "6px",
                cursor: "pointer"
              }}
            >
              Buscar Reservas
            </button>
          </div>

          {reservasProfessor.length > 0 && (
            <div style={{ marginBottom: "20px" }}>
              <label style={{ fontWeight: "bold", display: "block", marginBottom: "8px" }}>
                Selecione o ativo reservado:
              </label>
              <select
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setReservaSelecionada(reservasProfessor.find((r) => r.id === id) || null);
                }}
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
              >
                <option value="">Selecione...</option>
                {reservasProfessor.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.tipo === "PROJETOR"
                      ? `Projetor ${item.marca} (${item.patrimonio})`
                      : `Chave Sala ${item.sala} - Bloco ${item.bloco}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {reservaSelecionada && (
            <div style={{
              backgroundColor: "#f8fafc",
              padding: "20px",
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              marginTop: "20px"
            }}>
              <h3 style={{ marginBottom: "15px", color: "#0d3b66" }}>Detalhes da Liberação</h3>
              
              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", fontWeight: "bold", marginBottom: "5px" }}>
                  Código de Confirmação (4 dígitos)
                </label>
                <input
                  type="text"
                  maxLength={4}
                  placeholder="Ex: 1234"
                  value={codigoConfirmacao}
                  onChange={(e) => setCodigoConfirmacao(e.target.value)}
                  style={{
                    padding: "10px",
                    borderRadius: "6px",
                    border: "1px solid #ccc",
                    fontSize: "1.2rem",
                    letterSpacing: "4px",
                    textAlign: "center",
                    width: "120px"
                  }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", fontWeight: "bold", marginBottom: "5px" }}>
                  Sala de Uso / Local
                </label>
                <input
                  type="text"
                  placeholder="Ex: Bloco H - Sala H102"
                  value={salaUso}
                  onChange={(e) => setSalaUso(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
                />
              </div>

              {reservaSelecionada.tipo === "PROJETOR" && (
                <div style={{ marginBottom: "20px" }}>
                  <label style={{ display: "block", fontWeight: "bold", marginBottom: "8px" }}>
                    Acessórios Retirados (Opcional):
                  </label>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <input
                        type="checkbox"
                        checked={acessoriosSelecionados.controleRemoto}
                        onChange={(e) => setAcessoriosSelecionados({ ...acessoriosSelecionados, controleRemoto: e.target.checked })}
                      />
                      Controle Remoto
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <input
                        type="checkbox"
                        checked={acessoriosSelecionados.caboHdmi}
                        onChange={(e) => setAcessoriosSelecionados({ ...acessoriosSelecionados, caboHdmi: e.target.checked })}
                      />
                      Cabo HDMI
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <input
                        type="checkbox"
                        checked={acessoriosSelecionados.caboPower}
                        onChange={(e) => setAcessoriosSelecionados({ ...acessoriosSelecionados, caboPower: e.target.checked })}
                      />
                      Cabo de Energia
                    </label>
                  </div>
                </div>
              )}

              <button
                onClick={confirmarEmprestimo}
                style={{
                  backgroundColor: "#10b981",
                  color: "white",
                  border: "none",
                  padding: "12px 20px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  width: "100%",
                  fontWeight: "bold"
                }}
              >
                Confirmar Saída
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: DEVOLUÇÃO */}
      {activeTab === "devolucao" && (
        <div className="tab-content" style={{ maxWidth: "600px" }}>
          <h2 style={{ color: "#0d3b66", marginBottom: "20px" }}>Registrar Devolução</h2>
          <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
            <input
              type="text"
              placeholder="Matrícula do Prof. ou Patrimônio do Ativo"
              value={devBusca}
              onChange={(e) => setDevBusca(e.target.value)}
              style={{ flex: 1, padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
            />
            <button
              onClick={buscarEmprestimo}
              style={{
                backgroundColor: "#0d3b66",
                color: "white",
                border: "none",
                padding: "10px 20px",
                borderRadius: "6px",
                cursor: "pointer"
              }}
            >
              Buscar Empréstimo
            </button>
          </div>

          {emprestimoAtivo && (
            <div style={{
              backgroundColor: "#f8fafc",
              padding: "20px",
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              marginTop: "20px"
            }}>
              <h3 style={{ marginBottom: "15px", color: "#0d3b66" }}>
                Empréstimo em Curso:{" "}
                {emprestimoAtivo.ativo?.tipo === "PROJETOR"
                  ? `Projetor ${emprestimoAtivo.ativo.marca} (${emprestimoAtivo.ativo.patrimonio})`
                  : `Chave Sala ${emprestimoAtivo.ativo?.sala}`}
              </h3>
              <p style={{ fontSize: "0.9rem", color: "#64748b", marginBottom: "15px" }}>
                Professor: <strong>{emprestimoAtivo.professorMatricula}</strong> <br/>
                Finalidade: {emprestimoAtivo.finalidadeAcademica || "Não informada"} <br/>
                Horário de Saída: {new Date(emprestimoAtivo.dataHoraSaida).toLocaleString()}
              </p>

              {emprestimoAtivo.acessoriosEmprestados && emprestimoAtivo.acessoriosEmprestados.length > 0 && (
                <div style={{ marginBottom: "20px" }}>
                  <label style={{ display: "block", fontWeight: "bold", marginBottom: "8px" }}>
                    Confirmar Retorno dos Acessórios Emprestados:
                  </label>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {emprestimoAtivo.acessoriosEmprestados.map((acc) => (
                      <label key={acc} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <input
                          type="checkbox"
                          checked={acessoriosDevolvidos[acc] || false}
                          onChange={(e) => setAcessoriosDevolvidos({ ...acessoriosDevolvidos, [acc]: e.target.checked })}
                        />
                        {acc === "controleRemoto" ? "Controle Remoto" : acc === "caboHdmi" ? "Cabo HDMI" : acc === "caboPower" ? "Cabo de Energia" : acc}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ marginBottom: "20px", borderTop: "1px solid #e2e8f0", paddingTop: "15px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: "bold", marginBottom: "10px", color: "#ef4444" }}>
                  <input
                    type="checkbox"
                    checked={marcarDefeito}
                    onChange={(e) => setMarcarDefeito(e.target.checked)}
                  />
                  Ativo Devolvido com Defeito (Enviar para Manutenção)
                </label>

                {marcarDefeito && (
                  <div>
                    <label style={{ display: "block", fontWeight: "bold", marginBottom: "5px" }}>
                      Descrição do Defeito (Obrigatório - RN06)
                    </label>
                    <textarea
                      placeholder="Descreva o problema técnico observado..."
                      value={descricaoDefeito}
                      onChange={(e) => setDescricaoDefeito(e.target.value)}
                      rows={3}
                      style={{
                        width: "100%",
                        padding: "10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontFamily: "inherit"
                      }}
                    />
                  </div>
                )}
              </div>

              <button
                onClick={confirmarDevolucao}
                style={{
                  backgroundColor: "#0d3b66",
                  color: "white",
                  border: "none",
                  padding: "12px 20px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  width: "100%",
                  fontWeight: "bold"
                }}
              >
                Confirmar Devolução
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: TROCA POR DEFEITO */}
      {activeTab === "troca" && (
        <div className="tab-content" style={{ maxWidth: "600px" }}>
          <h2 style={{ color: "#0d3b66", marginBottom: "20px" }}>Troca Rápida de Ativo por Defeito</h2>
          
          <div style={{ marginBottom: "20px" }}>
            <label style={{ fontWeight: "bold", display: "block", marginBottom: "8px" }}>
              Selecione o Empréstimo em Curso com Defeito:
            </label>
            <select
              onChange={(e) => {
                const id = Number(e.target.value);
                setEmprestimoTroca(todosEmprestimos.find((m) => m.id === id) || null);
              }}
              style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
            >
              <option value="">Selecione...</option>
              {todosEmprestimos.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.professorMatricula} - {item.ativo?.tipo === "PROJETOR"
                    ? `Projetor ${item.ativo.marca} (${item.ativo.patrimonio})`
                    : `Chave Sala ${item.ativo?.sala}`}
                </option>
              ))}
            </select>
          </div>

          {emprestimoTroca && (
            <div style={{
              backgroundColor: "#f8fafc",
              padding: "20px",
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              marginTop: "20px"
            }}>
              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", fontWeight: "bold", marginBottom: "5px" }}>
                  Descrição Obrigatória do Defeito (RN06)
                </label>
                <textarea
                  placeholder="Qual foi a falha técnica apresentada?"
                  value={defeitoTroca}
                  onChange={(e) => setDefeitoTroca(e.target.value)}
                  rows={3}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "6px",
                    border: "1px solid #ccc",
                    fontFamily: "inherit"
                  }}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ fontWeight: "bold", display: "block", marginBottom: "8px" }}>
                  Selecione o Ativo Substituto Disponível:
                </label>
                <select
                  value={ativoSubstituto}
                  onChange={(e) => setAtivoSubstituto(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
                >
                  <option value="">Selecione...</option>
                  {ativosDisponiveisSub
                    .filter((a) => a.tipo === emprestimoTroca.ativo?.tipo)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.tipo === "PROJETOR"
                          ? `Projetor ${item.marca} - ${item.modelo} (${item.patrimonio})`
                          : `Chave Sala ${item.sala} - Bloco ${item.bloco}`}
                      </option>
                    ))}
                </select>
                {ativosDisponiveisSub.filter((a) => a.tipo === emprestimoTroca.ativo?.tipo).length === 0 && (
                  <span style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "5px", display: "block" }}>
                    Não há outros ativos substitutos disponíveis no momento.
                  </span>
                )}
              </div>

              <button
                onClick={confirmarTroca}
                style={{
                  backgroundColor: "#eab308",
                  color: "black",
                  border: "none",
                  padding: "12px 20px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  width: "100%",
                  fontWeight: "bold"
                }}
              >
                Efetuar Troca por Substituição
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
