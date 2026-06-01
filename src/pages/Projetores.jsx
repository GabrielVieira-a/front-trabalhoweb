import "../styles/projetores.css";

import { useState } from "react";

export default function Projetores() {

  const [projetores, setProjetores] = useState([
    {
      id: 1,
      patrimonio: "12345",
      marca: "Epson",
      modelo: "X39",
      status: "Disponível"
    }
  ]);

  const [patrimonio, setPatrimonio] = useState("");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [status, setStatus] = useState("");

  const [editandoId, setEditandoId] = useState(null);

  function limparCampos() {
    setPatrimonio("");
    setMarca("");
    setModelo("");
    setStatus("");
  }

  function salvarProjetor() {

    if (
      !patrimonio ||
      !marca ||
      !modelo ||
      !status
    ) {
      alert("Preencha todos os campos");
      return;
    }

    // EDITAR
    if (editandoId) {

      const listaAtualizada =
        projetores.map((item) => {

          if (item.id === editandoId) {
            return {
              ...item,
              patrimonio,
              marca,
              modelo,
              status
            };
          }

          return item;
        });

      setProjetores(listaAtualizada);

      setEditandoId(null);

      limparCampos();

      return;
    }

    // NOVO
    const novoProjetor = {
      id: Date.now(),
      patrimonio,
      marca,
      modelo,
      status
    };

    setProjetores([
      ...projetores,
      novoProjetor
    ]);

    limparCampos();
  }

  function editarProjetor(item) {

    setPatrimonio(item.patrimonio);
    setMarca(item.marca);
    setModelo(item.modelo);
    setStatus(item.status);

    setEditandoId(item.id);
  }

  function excluirProjetor(id) {

    const confirmar =
      confirm(
        "Deseja realmente excluir?"
      );

    if (!confirmar) return;

    const listaAtualizada =
      projetores.filter(
        (item) => item.id !== id
      );

    setProjetores(listaAtualizada);
  }

  function cancelarEdicao() {

    limparCampos();

    setEditandoId(null);
  }

  return (
    <div className="page">

      <div className="page-header">

        <h1>Projetores</h1>

      </div>

      <div className="form-container">

        <input
          type="text"
          placeholder="Patrimônio"
          value={patrimonio}
          onChange={(e) =>
            setPatrimonio(e.target.value)
          }
        />

        <input
          type="text"
          placeholder="Marca"
          value={marca}
          onChange={(e) =>
            setMarca(e.target.value)
          }
        />

        <input
          type="text"
          placeholder="Modelo"
          value={modelo}
          onChange={(e) =>
            setModelo(e.target.value)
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

          <button onClick={salvarProjetor}>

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
            <th>Patrimônio</th>
            <th>Marca</th>
            <th>Modelo</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>

        </thead>

        <tbody>

          {
            projetores.map((item) => (

              <tr key={item.id}>

                <td>{item.patrimonio}</td>
                <td>{item.marca}</td>
                <td>{item.modelo}</td>
                <td>{item.status}</td>

                <td>

                  <button
                    className="edit-btn"
                    onClick={() =>
                      editarProjetor(item)
                    }
                  >
                    Editar
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      excluirProjetor(item.id)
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