import "../styles/chaves.css";

import { useState } from "react";

export default function Chaves() {

  const [chaves, setChaves] = useState([
    {
      id: 1,
      sala: "B12",
      bloco: "Bloco H",
      status: "Disponível"
    }
  ]);

  const [sala, setSala] = useState("");
  const [bloco, setBloco] = useState("");
  const [status, setStatus] = useState("");

  const [editandoId, setEditandoId] = useState(null);

  function limparCampos() {
    setSala("");
    setBloco("");
    setStatus("");
  }

  function salvarChave() {

    if (!sala || !bloco || !status) {
      alert("Preencha todos os campos");
      return;
    }

    // EDITAR
    if (editandoId) {

      const listaAtualizada =
        chaves.map((item) => {

          if (item.id === editandoId) {
            return {
              ...item,
              sala,
              bloco,
              status
            };
          }

          return item;
        });

      setChaves(listaAtualizada);

      setEditandoId(null);

      limparCampos();

      return;
    }

    // NOVO
    const novaChave = {
      id: Date.now(),
      sala,
      bloco,
      status
    };

    setChaves([
      ...chaves,
      novaChave
    ]);

    limparCampos();
  }

  function editarChave(item) {

    setSala(item.sala);
    setBloco(item.bloco);
    setStatus(item.status);

    setEditandoId(item.id);
  }

  function excluirChave(id) {

    const confirmar =
      confirm(
        "Deseja realmente excluir?"
      );

    if (!confirmar) return;

    const listaAtualizada =
      chaves.filter(
        (item) => item.id !== id
      );

    setChaves(listaAtualizada);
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
          onChange={(e) =>
            setSala(e.target.value)
          }
        />

        <input
          type="text"
          placeholder="Bloco"
          value={bloco}
          onChange={(e) =>
            setBloco(e.target.value)
          }
        />

        <input
          type="text"
          placeholder="Status"
          value={status}
          onChange={(e) =>
            setStatus(e.target.value)
          }
        />

        <div className="buttons">

          <button onClick={salvarChave}>

            {
              editandoId
                ? "Salvar Alterações"
                : "Cadastrar"
            }

          </button>

          {
            editandoId && (
              <button
                className="cancel-btn"
                onClick={cancelarEdicao}
              >
                Cancelar
              </button>
            )
          }

        </div>

      </div>

      <table>

        <thead>

          <tr>
            <th>Sala</th>
            <th>Bloco</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>

        </thead>

        <tbody>

          {
            chaves.map((item) => (

              <tr key={item.id}>

                <td>{item.sala}</td>
                <td>{item.bloco}</td>
                <td>{item.status}</td>

                <td>

                  <button
                    className="edit-btn"
                    onClick={() =>
                      editarChave(item)
                    }
                  >
                    Editar
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      excluirChave(item.id)
                    }
                  >
                    Excluir
                  </button>

                </td>

              </tr>

            ))
          }

        </tbody>

      </table>

    </div>
  );
}