import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Cpu, LogOut, User } from "lucide-react";
import { logout, restoreSession } from "./features/auth/authSlice";
import RobotForm from "./pages/robotsPage/components/RobotForm";
import RobotTable from "./pages/robotsPage/components/RobotTable";
import AuthPage from "./pages/authPage/AuthPage";
import ProfileModal from "./components/ProfileModal";
import "./App.css";

function App() {
  const dispatch = useDispatch();
  const { user, initialized, loading } = useSelector((s) => s.auth);
  const [showProfile, setShowProfile] = useState(false);

  // Restaurar sesión al cargar la app
  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  const handleLogout = () => dispatch(logout());

  // Mientras se verifica la sesión, mostrar pantalla de carga
  if (!initialized || loading) {
    return (
      <div className="app-loading">
        <div className="app-loading-spinner" />
      </div>
    );
  }

  // Sin sesión → pantalla de auth
  if (!user) {
    return <AuthPage />;
  }

  // Con sesión → app principal
  return (
    <div className="app-layout">
      {/* ── Navbar ── */}
      <header className="navbar">
        <div className="logo-section">
          <Cpu className="logo-icon" size={22} />
          <h1>Scraping<span>Panel</span></h1>
        </div>

        <div className="navbar-right">
          <div
            className="navbar-pill"
            onClick={() => setShowProfile(true)}
            style={{ cursor: "pointer", transition: "background 0.2s" }}
            title="Editar Perfil"
          >
            <User size={12} />
            {user.user_metadata?.name || user.email}
          </div>

          <div className="navbar-pill">
            <span className="navbar-pill-dot" />
            Backend activo
          </div>

          <button className="btn-logout" onClick={handleLogout} title="Cerrar sesión">
            <LogOut size={14} />
          </button>
        </div>
      </header>

      {/* ── Área principal ── */}
      <div className="main-area">

        {/* Sidebar: formulario */}
        <aside className="sidebar">
          <div className="sidebar-header">
            <div className="sidebar-header-top">
              <span className="sidebar-title">Nuevo Robot</span>
              <div className="sidebar-badge" />
            </div>
            <p className="sidebar-subtitle">Configura un nuevo extractor de datos</p>
          </div>
          <div className="sidebar-body">
            <RobotForm />
          </div>
        </aside>

        {/* Panel: tabla */}
        <main className="content-panel">
          <div className="content-panel-header">
            <div className="content-panel-title-group">
              <span className="content-panel-title">Mis Robots</span>
              <span className="content-panel-subtitle">
                Gestiona y ejecuta tus extractores de datos
              </span>
            </div>
          </div>
          <div className="content-panel-body">
            <RobotTable />
          </div>
        </main>

      </div>

      {showProfile && (
        <ProfileModal onClose={() => setShowProfile(false)} />
      )}
    </div>
  );
}

export default App;