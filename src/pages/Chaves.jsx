import "../styles/chaves.css";
import { useState, useEffect, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../contexts/AuthContext";

export default function Chaves() {
  const { user } = useContext(AuthContext);
  const [chaves, setChaves] = useState([]);
  const [sala, setSala] = useState("");
  const [bloco, setBloco] = useState("");
  const [ehReserva, setEhReserva] = useState(false);
  const [status, setStatus] = useState("Disponível");

  const [editandoId, setEditandoId] = useState(null);
  const [loading, setLoading] = useState(false);

  async function carregarChaves() {
    try {
      setLoading(true);
      const response = await api.get("/ativos?tipo=chave");
      const dados = response.data || [];
      const listaChaves = dados.filter(
        (item) => item.tipo === "CHAVE" || item.sala || item.bloco
      );
      setChaves(listaChaves);
    } catch (error) {
      console.error("Erro ao carregar chaves:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarChaves();
  }, []);

  function limparCampos() {
    setSala("");
    setBloco("");
    setEhReserva(false);
    setStatus("Disponível");
  }

  async function salvarChave() {
    if (!sala || !bloco) {
      alert("Preencha todos os campos obrigatórios");
      return;
    }

    const payload = {
      tipo: "CHAVE",
      sala,
      bloco,
      ehReserva,
      status: editandoId ? status : "Disponível"
    };

    try {
      if (editandoId) {
        await api.put(`/ativos/${editandoId}`, payload);
        alert("Chave atualizada com sucesso!");
      } else {
        await api.post("/ativos", payload);
        alert("Chave cadastrada com sucesso!");
      }
      setEditandoId(null);
      limparCampos();
      carregarChaves();
    } catch (error) {
      console.error("Erro ao salvar chave:", error);
      alert(error.response?.data?.message || "Erro ao salvar chave");
    }
  }

  function editarChave(item) {
    setSala(item.sala || "");
    setBloco(item.bloco || "");
    setEhReserva(item.ehReserva || false);
    setStatus(item.status || "Disponível");
    setEditandoId(item.id);
  }

  async function excluirChave(id) {
    if (user?.role !== "ADMIN") {
      alert("Apenas administradores podem excluir chaves (RN07).");
      return;
    }

    const confirmar = confirm("Deseja realmente excluir esta chave?");
    if (!confirmar) return;

    try {
      await api.delete(`/ativos/${id}`);
      alert("Chave excluída com sucesso!");
      carregarChaves();
    } catch (error) {
      console.error("Erro ao excluir chave:", error);
      alert(error.response?.data?.message || "Erro ao excluir chave");
    }
  }

  function cancelarEdicao() {
    limparCampos();
    setEditandoId(null);
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Chaves</h1>
      </div>

      <div className="form-container">
        <input
          type="text"
          placeholder="Sala"
          value={sala}
          onChange={(e) => setSala(e.target.value)}
        />
        <input
          type="text"
          placeholder="Bloco"
          value={bloco}
          onChange={(e) => setBloco(e.target.value)}
        />

        <label style={{ display: "flex", alignItems: "center", gap: "10px", margin: "10px 0" }}>
          <input
            type="checkbox"
            checked={ehReserva}
            onChange={(e) => setEhReserva(e.target.checked)}
          />
          Chave Reserva (ehReserva)
        </label>

        {editandoId && (
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc", width: "100%", marginBottom: "15px" }}
          >
            <option value="Disponível">Disponível</option>
            <option value="Reservado">Reservado</option>
            <option value="Emprestado">Emprestado</option>
            <option value="Em Manutenção">Em Manutenção</option>
          </select>
        )}

        <div className="buttons">
          <button onClick={salvarChave}>
            {editandoId ? "Salvar Alterações" : "Cadastrar"}
          </button>
          {editandoId && (
            <button className="cancel-btn" onClick={cancelarEdicao}>
              Cancelar
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p>Carregando chaves...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Sala</th>
              <th>Bloco</th>
              <th>Cópia Reserva?</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {chaves.map((item) => (
              <tr key={item.id}>
                <td>{item.sala}</td>
                <td>{item.bloco}</td>
                <td>{item.ehReserva ? "Sim" : "Não"}</td>
                <td>
                  <span className={`status-tag ${item.status?.toLowerCase().replace(" ", "-")}`}>
                    {item.status}
                  </span>
                </td>
                <td>
                  <button className="edit-btn" onClick={() => editarChave(item)}>
                    Editar
                  </button>
                  {user?.role === "ADMIN" && (
                    <button className="delete-btn" onClick={() => excluirChave(item.id)}>
                      Excluir
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {chaves.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>Nenhuma chave cadastrada.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}