import "../styles/relatorios.css";

import { useState } from "react";

export default function Relatorios() {

  const [dataInicial, setDataInicial] =
    useState("");

  const [dataFinal, setDataFinal] =
    useState("");

  const [relatorios, setRelatorios] =
    useState([]);

  function gerarRelatorio() {

    if (!dataInicial || !dataFinal) {
      alert("Selecione as datas");
      return;
    }

    const hoje =
      new Date()
        .toISOString()
        .split("T")[0];

    const dadosMockados = [
      {
        id: 1,
        tipo: "Projetor",
        descricao: "Projetor Epson X39",
        data: hoje
      },
      {
        id: 2,
        tipo: "Chave",
        descricao: "Sala B12",
        data: hoje
      },
      {
        id: 3,
        tipo: "Usuário",
        descricao: "Cadastro Gabriel",
        data: hoje
      },
      {
        id: 4,
        tipo: "Projetor",
        descricao: "Projetor BenQ MX560",
        data: hoje
      }
    ];

    const filtrados =
      dadosMockados.filter((item) => {

        return (
          item.data >= dataInicial &&
          item.data <= dataFinal
        );
      });

    setRelatorios(filtrados);

    if (filtrados.length === 0) {
      alert("Nenhum resultado encontrado");
    }
  }

  function limparRelatorio() {

    setDataInicial("");
    setDataFinal("");

    setRelatorios([]);
  }

  return (
    <div className="page">

      <div className="page-header">

        <h1>
          Relatórios
        </h1>

      </div>

      <div className="relatorio-container">

        <div className="input-group">

          <label>
            Data Inicial
          </label>

          <input
            type="date"
            value={dataInicial}
            onChange={(e) =>
              setDataInicial(
                e.target.value
              )
            }
          />

        </div>

        <div className="input-group">

          <label>
            Data Final
          </label>

          <input
            type="date"
            value={dataFinal}
            onChange={(e) =>
              setDataFinal(
                e.target.value
              )
            }
          />

        </div>

      </div>

      <div className="buttons">

        <button
          onClick={gerarRelatorio}
        >
          Gerar Relatório
        </button>

        <button
          className="clear-btn"
          onClick={limparRelatorio}
        >
          Limpar
        </button>

      </div>

      {
        relatorios.length > 0 && (

          <div className="resultado-box">

            <div className="resultado-header">

              <h2>
                Resultados Encontrados:
                {" "}
                {relatorios.length}
              </h2>

            </div>

            <table>

              <thead>

                <tr>

                  <th>Tipo</th>

                  <th>Descrição</th>

                  <th>Data</th>

                </tr>

              </thead>

              <tbody>

                {
                  relatorios.map((item) => (

                    <tr key={item.id}>

                      <td>
                        {item.tipo}
                      </td>

                      <td>
                        {item.descricao}
                      </td>

                      <td>
                        {item.data}
                      </td>

                    </tr>

                  ))
                }

              </tbody>

            </table>

          </div>

        )
      }

    </div>
  );
}