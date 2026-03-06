import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login, register, clearError } from "../../features/auth/authSlice";
import "./AuthPage.css";

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   VISTA LOGIN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const LoginView = ({ onSwitchToRegister, form, onChange, onSubmit, loading, error }) => {
    const [showPass, setShowPass] = useState(false);

    return (
        <>
            {/* Nav */}
            <header className="authNav">
                <div className="navBrand">
                    <div className="navIconBox">
                        <span className="material-symbols-outlined navIcon">hub</span>
                    </div>
                    <span className="navBrandName">ScrapingPanel</span>
                </div>
            </header>

            {/* Main */}
            <main className="authMain">
                <div className="glow glowCenter" />

                <div className="loginCard">
                    <h1 className="loginCardTitle">Bienvenido de nuevo</h1>
                    <p className="loginCardSubtitle">Inicia sesión para gestionar tu infraestructura de scraping</p>

                    {error && (
                        <div className="alertBox alertError" style={{ marginBottom: 20 }}>
                            <span className="material-symbols-outlined alertIcon">error</span>
                            <span>{error}</span>
                        </div>
                    )}

                    <form className="authForm" onSubmit={onSubmit}>
                        {/* Email */}
                        <div className="fGroup">
                            <label className="fLabel" style={{ marginLeft: 4 }}>Correo Electrónico</label>
                            <div className="inputWrap">
                                <span className="material-symbols-outlined iIcon">mail</span>
                                <input
                                    className="fInput"
                                    type="email"
                                    name="email"
                                    placeholder="nombre@empresa.com"
                                    value={form.email}
                                    onChange={onChange}
                                    required
                                    autoComplete="email"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="fGroup">
                            <div className="fLabelRow" style={{ paddingLeft: 4 }}>
                                <label className="fLabel">Contraseña</label>
                                <a className="fForgot" href="#">¿Olvidaste tu contraseña?</a>
                            </div>
                            <div className="inputWrap">
                                <span className="material-symbols-outlined iIcon">lock</span>
                                <input
                                    className="fInput fInputPass"
                                    type={showPass ? "text" : "password"}
                                    name="password"
                                    placeholder="••••••••"
                                    value={form.password}
                                    onChange={onChange}
                                    required
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    className="eyeBtn"
                                    onClick={() => setShowPass(!showPass)}
                                >
                                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                                        {showPass ? "visibility_off" : "visibility"}
                                    </span>
                                </button>
                            </div>
                        </div>

                        {/* Remember */}
                        <div className="checkRow">
                            <input className="fCheckbox" type="checkbox" id="remember" />
                            <label className="checkLabel" htmlFor="remember">
                                Recordar este dispositivo
                            </label>
                        </div>

                        <p className="regNote" style={{ marginTop: "1rem" }}>
                            Al iniciar sesión, aceptas nuestros <a href="#">Términos y Condiciones</a> y <a href="#">Política de Privacidad</a>.
                        </p>

                        {/* Submit */}
                        <button type="submit" className="btnPrimary" disabled={loading}>
                            {loading ? (
                                <><div className="btnSpinner" /> Iniciando sesión...</>
                            ) : (
                                <>Iniciar Sesión <span className="material-symbols-outlined btnArrow">arrow_forward</span></>
                            )}
                        </button>
                    </form>

                    {/* Switch */}
                    <div className="cardBottom">
                        ¿No tienes una cuenta?
                        <button className="cardBottomLink" onClick={onSwitchToRegister}>
                            Regístrate gratis
                        </button>
                    </div>
                </div>
            </main>

            {/* Decoración fondo */}
            <div className="bgDecor">
                <span className="material-symbols-outlined bgDecorIcon">database</span>
            </div>
        </>
    );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   VISTA REGISTRO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const RegisterView = ({ onSwitchToLogin, form, onChange, onSubmit, loading, error, registered }) => {
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [confirmPass, setConfirmPass] = useState("");
    const [passError, setPassError] = useState("");

    const handleConfirmChange = (e) => {
        setConfirmPass(e.target.value);
        setPassError("");
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (form.password !== confirmPass) {
            setPassError("Las contraseñas no coinciden");
            return;
        }
        onSubmit(e);
    };

    return (
        <>
            {/* Nav */}
            <header className="authNav bordered">
                <div className="navBrand">
                    <svg className="navIconSvg" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                        <path clipRule="evenodd" d="M47.2426 24L24 47.2426L0.757355 24L24 0.757355L47.2426 24ZM12.2426 21H35.7574L24 9.24264L12.2426 21Z" fill="currentColor" fillRule="evenodd" />
                    </svg>
                    <span className="navBrandName">ScrapingPanel</span>
                </div>
                <div className="navRight">
                    <span className="navHint" style={{ display: window.innerWidth > 640 ? "inline" : "none" }}>
                        ¿Ya tienes una cuenta?
                    </span>
                    <button className="navBtnOutline" onClick={onSwitchToLogin}>Iniciar Sesión</button>
                </div>
            </header>

            {/* Main */}
            <main className="authMain">
                <div className="glow glowTopLeft" />
                <div className="glow glowBottomRight" />

                <div className="regWrapper">
                    <h1 className="regTitle">Empieza a construir hoy</h1>
                    <p className="regSubtitle">Únete a la plataforma moderna de gestión de web scraping.</p>

                    <div className="regCard">

                        {registered ? (
                            <div className="alertBox alertSuccess">
                                <span className="material-symbols-outlined alertIcon">check_circle</span>
                                <span>
                                    ¡Registro exitoso! Revisa tu correo <strong>{form.email}</strong> para
                                    confirmar tu cuenta antes de iniciar sesión.
                                </span>
                            </div>
                        ) : (
                            <form className="authForm" onSubmit={handleSubmit}>

                                {(error || passError) && (
                                    <div className="alertBox alertError">
                                        <span className="material-symbols-outlined alertIcon">error</span>
                                        <span>{passError || error}</span>
                                    </div>
                                )}

                                {/* Grid nombre + email */}
                                <div className="fieldRow2">
                                    <div className="fGroup">
                                        <label className="fLabel">Nombre Completo</label>
                                        <div className="inputWrap">
                                            <span className="material-symbols-outlined iIcon">person</span>
                                            <input
                                                className="fInput"
                                                type="text"
                                                name="name"
                                                placeholder="Juan Pérez"
                                                value={form.name}
                                                onChange={onChange}
                                                required
                                                autoComplete="name"
                                            />
                                        </div>
                                    </div>

                                    <div className="fGroup">
                                        <label className="fLabel">Correo Electrónico</label>
                                        <div className="inputWrap">
                                            <span className="material-symbols-outlined iIcon">mail</span>
                                            <input
                                                className="fInput"
                                                type="email"
                                                name="email"
                                                placeholder="nombre@empresa.com"
                                                value={form.email}
                                                onChange={onChange}
                                                required
                                                autoComplete="email"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Create Password */}
                                <div className="fGroup">
                                    <label className="fLabel">Crear Contraseña</label>
                                    <div className="inputWrap">
                                        <span className="material-symbols-outlined iIcon">lock</span>
                                        <input
                                            className="fInput fInputPass"
                                            type={showPass ? "text" : "password"}
                                            name="password"
                                            placeholder="••••••••"
                                            value={form.password}
                                            onChange={onChange}
                                            required
                                            minLength={6}
                                            autoComplete="new-password"
                                        />
                                        <button type="button" className="eyeBtn" onClick={() => setShowPass(!showPass)}>
                                            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                                                {showPass ? "visibility_off" : "visibility"}
                                            </span>
                                        </button>
                                    </div>
                                </div>

                                {/* Confirm Password */}
                                <div className="fGroup">
                                    <label className="fLabel">Confirmar Contraseña</label>
                                    <div className="inputWrap">
                                        <span className="material-symbols-outlined iIcon">lock_reset</span>
                                        <input
                                            className="fInput fInputPass"
                                            type={showConfirm ? "text" : "password"}
                                            name="confirmPassword"
                                            placeholder="••••••••"
                                            value={confirmPass}
                                            onChange={handleConfirmChange}
                                            required
                                            minLength={6}
                                            autoComplete="new-password"
                                        />
                                        <button type="button" className="eyeBtn" onClick={() => setShowConfirm(!showConfirm)}>
                                            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                                                {showConfirm ? "visibility_off" : "visibility"}
                                            </span>
                                        </button>
                                    </div>
                                </div>

                                {/* Terms */}
                                <div className="checkRow">
                                    <input className="fCheckbox" type="checkbox" id="terms" required />
                                    <label className="checkLabel" htmlFor="terms">
                                        He leído y acepto los <a href="#" style={{ textDecoration: "underline" }}>Términos y Condiciones</a> y la <a href="#" style={{ textDecoration: "underline" }}>Política de Privacidad</a>.
                                    </label>
                                </div>

                                {/* Submit */}
                                <button type="submit" className="btnPrimary" disabled={loading}>
                                    {loading ? (
                                        <><div className="btnSpinner" /> Creando cuenta...</>
                                    ) : (
                                        <>Crear Cuenta <span className="material-symbols-outlined btnArrow">arrow_forward</span></>
                                    )}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   COMPONENTE PRINCIPAL
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const AuthPage = () => {
    const dispatch = useDispatch();
    const { loading, error } = useSelector((s) => s.auth);

    const [mode, setMode] = useState("login");
    const [registered, setRegistered] = useState(false);
    const [form, setForm] = useState({ name: "", email: "", password: "" });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        if (error) dispatch(clearError());
    };

    const switchTo = (m) => {
        setMode(m);
        setForm({ name: "", email: "", password: "" });
        setRegistered(false);
        dispatch(clearError());
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        dispatch(login({ email: form.email, password: form.password }));
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        const result = await dispatch(
            register({ email: form.email, password: form.password, name: form.name })
        );
        if (!result.error) setRegistered(true);
    };

    const pageClass = `authPage ${mode === "login" ? "modeLogin" : "modeRegister"}`;

    return (
        <div className={pageClass}>
            {mode === "login" ? (
                <LoginView
                    onSwitchToRegister={() => switchTo("register")}
                    form={form}
                    onChange={handleChange}
                    onSubmit={handleLoginSubmit}
                    loading={loading}
                    error={error}
                />
            ) : (
                <RegisterView
                    onSwitchToLogin={() => switchTo("login")}
                    form={form}
                    onChange={handleChange}
                    onSubmit={handleRegisterSubmit}
                    loading={loading}
                    error={error}
                    registered={registered}
                />
            )}
        </div>
    );
};

export default AuthPage;
