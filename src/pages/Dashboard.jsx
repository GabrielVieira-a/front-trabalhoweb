import "../styles/dashboard.css";

export default function Dashboard() {
  return (
    <div className="dashboard">

      <h1>
        Dashboard
      </h1>

      <div className="cards">

        <div className="card">
          <h2>Projetores</h2>
          <span>12</span>
        </div>

        <div className="card">
          <h2>Reservas</h2>
          <span>5</span>
        </div>

        <div className="card">
          <h2>Usuários</h2>
          <span>18</span>
        </div>

        <div className="card">
          <h2>Empréstimos</h2>
          <span>8</span>
        </div>

      </div>

    </div>
  );
}