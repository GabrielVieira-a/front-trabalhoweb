import "../styles/usuarios.css";

import { useState } from "react";

export default function Usuarios() {

  const [usuarios, setUsuarios] = useState([
    {
      id: 1,
      nome: "Gabriel",
      matricula: "2082342",
      perfil: "ADMIN"
    }
  ]);

  const [nome, setNome] = useState("");
  const [matricula, setMatricula] = useState("");
  const [perfil, setPerfil] = useState("");

  const [editandoId, setEditandoId] = useState(null);

  function limparCampos() {
    setNome("");
    setMatricula("");
    setPerfil("");
  }

  function salvarUsuario() {

    if (!nome || !matricula || !perfil) {
      alert("Preencha todos os campos");
      return;
    }

    // EDITAR
    if (editandoId) {

      const listaAtualizada =
        usuarios.map((item) => {

          if (item.id === editandoId) {
            return {
              ...item,
              nome,
              matricula,
              perfil
            };
          }

          return item;
        });

      setUsuarios(listaAtualizada);

      setEditandoId(null);

      limparCampos();

      return;
    }

    // NOVO
    const novoUsuario = {
      id: Date.now(),
      nome,
      matricula,
      perfil
    };

    setUsuarios([
      ...usuarios,
      novoUsuario
    ]);

    limparCampos();
  }

  function editarUsuario(item) {

    setNome(item.nome);
    setMatricula(item.matricula);
    setPerfil(item.perfil);

    setEditandoId(item.id);
  }

  function excluirUsuario(id) {

    const confirmar =
      confirm(
        "Deseja realmente excluir?"
      );

    if (!confirmar) return;

    const listaAtualizada =
      usuarios.filter(
        (item) => item.id !== id
      );

    setUsuarios(listaAtualizada);
  }

  function cancelarEdicao() {

    limparCampos();

    setEditandoId(null);
  }

  return (
    <div className="page">

      <div className="page-header">
        <h1>Usuários</h1>
      </div>

      <div className="form-container">

        <input
          type="text"
          placeholder="Nome"
          value={nome}
          onChange={(e) =>
            setNome(e.target.value)
          }
        />

        <input
          type="text"
          placeholder="Matrícula"
          value={matricula}
          onChange={(e) =>
            setMatricula(e.target.value)
          }
        />

        <select
          value={perfil}
          onChange={(e) =>
            setPerfil(e.target.value)
          }
        >

          <option value="">
            Selecione o Perfil
          </option>

          <option value="ADMIN">
            ADMIN
          </option>

          <option value="ATENDENTE">
            ATENDENTE
          </option>

          <option value="PROFESSOR">
            PROFESSOR
          </option>

        </select>

        <div className="buttons">

          <button onClick={salvarUsuario}>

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
            <th>Nome</th>
            <th>Matrícula</th>
            <th>Perfil</th>
            <th>Ações</th>
          </tr>

        </thead>

        <tbody>

          {
            usuarios.map((item) => (

              <tr key={item.id}>

                <td>{item.nome}</td>
                <td>{item.matricula}</td>
                <td>{item.perfil}</td>

                <td>

                  <button
                    className="edit-btn"
                    onClick={() =>
                      editarUsuario(item)
                    }
                  >
                    Editar
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      excluirUsuario(item.id)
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