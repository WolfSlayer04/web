import { useState, useEffect, useRef } from "react";
import api from "../../../api/axios";
import { CheckSquare, AlertTriangle, Zap } from "lucide-react";
import styles from "../css/AmazonPreviewSelector.module.css";

/**
 * AmazonPreviewSelector
 *
 * Cuando el usuario pega una URL de Amazon, este componente:
 * 1. Llama al backend para extraer los datos del producto
 * 2. Muestra una tarjeta con imagen + campos (precio, nombre, etc.)
 * 3. El usuario marca con ✅ los campos que quiere extraer
 * 4. Al hacer "Aplicar selección" rellena automáticamente los selectores del formulario
 *
 * Props:
 *  - url: string — URL actual del campo URL del formulario
 *  - onApply: (selectors: [{field_name, css_selector}][]) => void
 */
const AmazonPreviewSelector = ({ url, onApply }) => {
    const [fields, setFields] = useState([]);
    const [selected, setSelected] = useState({}); // key -> boolean
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [visible, setVisible] = useState(false);
    const debounceRef = useRef(null);
    const lastFetchedUrl = useRef(null);

    const isAmazonUrl = (u) => {
        try {
            const hostname = new URL(u.startsWith("http") ? u : `https://${u}`).hostname;
            return hostname.includes("amazon.");
        } catch {
            return false;
        }
    };

    useEffect(() => {
        if (!url || !isAmazonUrl(url)) {
            setVisible(false);
            setFields([]);
            setSelected({});
            return;
        }

        // Debounce: esperar 900ms tras el último cambio
        if (debounceRef.current) clearTimeout(debounceRef.current);

        debounceRef.current = setTimeout(async () => {
            if (lastFetchedUrl.current === url) return; // ya lo fetché
            lastFetchedUrl.current = url;

            try {
                setVisible(true);
                setLoading(true);
                setError(null);
                setFields([]);
                setSelected({});

                const { data } = await api.get(
                    `/preview/amazon?url=${encodeURIComponent(url)}`
                );

                const fetchedFields = data.fields || [];
                setFields(fetchedFields);

                // Pre-seleccionar los campos encontrados por defecto
                const initialSelected = {};
                fetchedFields.forEach((f) => {
                    if (f.found && f.key !== "descripcion_breve") {
                        initialSelected[f.key] = true;
                    }
                });
                setSelected(initialSelected);
            } catch (err) {
                setError(err.response?.data?.error || err.message);
            } finally {
                setLoading(false);
            }
        }, 900);

        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [url]);

    const toggleField = (key, found) => {
        if (!found) return;
        setSelected((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const handleApply = () => {
        const chosen = fields
            .filter((f) => selected[f.key] && f.found)
            .map((f) => ({
                field_name: f.label.toLowerCase().replace(/\s+/g, "_"),
                css_selector: f.selector,
            }));

        if (chosen.length === 0) return;
        onApply(chosen);
    };

    const selectedCount = Object.values(selected).filter(Boolean).length;

    // ── Separar imagen de los demás campos ──
    const imageField = fields.find((f) => f.key === "imagen_principal");
    const textFields = fields.filter((f) => f.key !== "imagen_principal");

    if (!visible) return null;

    return (
        <div className={styles.panel}>
            {/* Header */}
            <div className={styles.panelHeader}>
                <div className={styles.panelDot} />
                <span className={styles.panelTitle}>Vista previa del producto</span>
                {!loading && fields.length > 0 && (
                    <span className={styles.panelBadge}>
                        {fields.filter((f) => f.found).length} campos detectados
                    </span>
                )}
            </div>

            {/* Estado: cargando */}
            {loading && (
                <div className={styles.loadingState}>
                    <div className={styles.spinner} />
                    <span className={styles.loadingText}>
                        Analizando producto en Amazon...
                    </span>
                </div>
            )}

            {/* Estado: error */}
            {!loading && error && (
                <div className={styles.errorState}>
                    <AlertTriangle size={15} />
                    <span>No se pudo obtener el producto: {error}</span>
                </div>
            )}

            {/* ── Contenido principal ── */}
            {!loading && !error && fields.length > 0 && (
                <>
                    <div className={styles.productLayout}>
                        {/* Columna imagen */}
                        <div className={styles.imageColumn}>
                            {imageField?.value ? (
                                <img
                                    src={imageField.value}
                                    alt="Producto"
                                    className={styles.productImage}
                                />
                            ) : (
                                <div className={styles.imagePlaceholder}>📦</div>
                            )}

                            {/* Checkbox para la imagen */}
                            {imageField && (
                                <label
                                    className={styles.imageCheckRow}
                                    onClick={() => toggleField("imagen_principal", imageField.found)}
                                >
                                    <input
                                        type="checkbox"
                                        className={styles.checkbox}
                                        checked={!!selected["imagen_principal"]}
                                        disabled={!imageField.found}
                                        onChange={() => { }} // controlled vía onClick del label
                                    />
                                    <span className={styles.imageCheckLabel}>Incluir imagen</span>
                                </label>
                            )}
                        </div>

                        {/* Columna campos de texto */}
                        <div className={styles.fieldsColumn}>
                            {textFields.map((field) => (
                                <div
                                    key={field.key}
                                    className={[
                                        styles.fieldRow,
                                        selected[field.key] ? styles.selected : "",
                                        !field.found ? styles.notFound : "",
                                    ].join(" ")}
                                    onClick={() => toggleField(field.key, field.found)}
                                >
                                    <div className={styles.checkboxWrap}>
                                        <input
                                            type="checkbox"
                                            className={styles.checkbox}
                                            checked={!!selected[field.key]}
                                            disabled={!field.found}
                                            onChange={() => { }}
                                        />
                                    </div>

                                    <div className={styles.fieldInfo}>
                                        <div className={styles.fieldLabel}>
                                            {field.label}
                                            {!field.found && (
                                                <span className={styles.notFoundTag}>no encontrado</span>
                                            )}
                                        </div>

                                        {field.found && field.value ? (
                                            <div className={styles.fieldValue} title={field.value}>
                                                {field.value.length > 80
                                                    ? field.value.slice(0, 80) + "…"
                                                    : field.value}
                                            </div>
                                        ) : (
                                            <div className={styles.fieldValueEmpty}>—</div>
                                        )}

                                        <div className={styles.selectorTag}>{field.selector}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className={styles.panelFooter}>
                        <span className={styles.selectedCount}>
                            <span>{selectedCount}</span> campos seleccionados
                        </span>
                        <button
                            type="button"
                            className={styles.btnApply}
                            onClick={handleApply}
                            disabled={selectedCount === 0}
                        >
                            <Zap size={13} />
                            Aplicar selección
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default AmazonPreviewSelector;
