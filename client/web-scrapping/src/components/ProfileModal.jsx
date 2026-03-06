import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateProfile } from "../features/auth/authSlice";
import { X, CheckCircle, AlertCircle, Save } from "lucide-react";
import "./ProfileModal.css";

const ProfileModal = ({ onClose }) => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((s) => s.auth);

    const [name, setName] = useState("");
    const [whatsappNumber, setWhatsappNumber] = useState("");
    const [notificationFrequency, setNotificationFrequency] = useState("cada_dia"); // cada_dia, cada_12_horas, cada_6_horas

    const [statusMessage, setStatusMessage] = useState(null);
    const [statusType, setStatusType] = useState(""); // "success" or "error"

    useEffect(() => {
        if (user && user.user_metadata) {
            setName(user.user_metadata.name || "");
            setWhatsappNumber(user.user_metadata.whatsapp_number || "");
            setNotificationFrequency(user.user_metadata.notification_frequency || "cada_dia");
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatusMessage(null);

        // Basic validation for whatsapp number (must include country code, numbers only, etc.)
        const numClean = whatsappNumber.replace(/\D/g, "");
        if (numClean && numClean.length < 10) {
            setStatusType("error");
            setStatusMessage("Ingresa un número de WhatsApp válido con código de país.");
            return;
        }

        const result = await dispatch(updateProfile({
            name,
            whatsapp_number: whatsappNumber,
            notification_frequency: notificationFrequency
        }));

        if (!result.error) {
            setStatusType("success");
            setStatusMessage("Perfil actualizado exitosamente.");
            setTimeout(() => {
                onClose();
            }, 1500);
        } else {
            setStatusType("error");
            setStatusMessage("Error al actualizar el perfil.");
        }
    };

    return (
        <div className="profile-modal-overlay">
            <div className="profile-modal-content">
                <div className="profile-modal-header">
                    <h2>Editar Perfil</h2>
                    <button className="profile-btn-close" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                {statusMessage && (
                    <div className={`profile-alert ${statusType === "success" ? "profile-alert-success" : "profile-alert-error"}`}>
                        {statusType === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                        <span>{statusMessage}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="profile-form-group">
                        <label>Nombre Completo</label>
                        <input
                            type="text"
                            className="profile-input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Tu nombre y apellido"
                            required
                        />
                    </div>

                    <div className="profile-form-group">
                        <label>Notificaciones de WhatsApp</label>
                        <input
                            type="text"
                            className="profile-input"
                            value={whatsappNumber}
                            onChange={(e) => setWhatsappNumber(e.target.value)}
                            placeholder="+521234567890"
                        />
                        <span className="profile-help-text">
                            Añade tu código de país. (Ej. +52 para México).
                        </span>
                    </div>

                    <div className="profile-form-group">
                        <label>Frecuencia de Notificaciones</label>
                        <select
                            className="profile-select"
                            value={notificationFrequency}
                            onChange={(e) => setNotificationFrequency(e.target.value)}
                        >
                            <option value="cada_dia">Cada día (24 horas)</option>
                            <option value="cada_12_horas">Cada 12 horas</option>
                            <option value="cada_6_horas">Cada 6 horas</option>
                        </select>
                    </div>

                    <div className="profile-modal-footer">
                        <button type="button" className="profile-btn profile-btn-cancel" onClick={onClose} disabled={loading}>
                            Cancelar
                        </button>
                        <button type="submit" className="profile-btn profile-btn-save" disabled={loading}>
                            {loading ? "Guardando..." : (
                                <>
                                    <Save size={16} /> Guardar
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProfileModal;
