import { X, CheckCircle2, ExternalLink } from "lucide-react";
import styles from "../css/ExecutionModal.module.css";

const ExecutionModal = ({ results, onClose }) => {
  if (!results) return null;

  /**
   * Los valores se guardaron en Supabase como JSON.stringify({ titulo, url })
   * o como strings simples. Esta función los parsea de forma segura.
   */
  const parseValue = (raw) => {
    if (typeof raw !== "string") return { titulo: String(raw ?? ""), url: null };
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed === "object" && parsed !== null) {
        return {
          titulo: parsed.titulo ?? "",
          url: parsed.url ?? null,
        };
      }
      return { titulo: raw, url: null };
    } catch {
      return { titulo: raw, url: null };
    }
  };

  const isImageUrl = (url) => {
    return (
      typeof url === "string" &&
      (url.match(/\.(jpeg|jpg|gif|png|webp)/i) ||
        url.includes("media-amazon.com") ||
        url.includes("images-amazon.com") ||
        url.includes("ssl-images-amazon"))
    );
  };

  // Agrupar resultados por field_name para mostrar como secciones
  const grouped = results.reduce((acc, item) => {
    const key = item.field_name;
    if (!acc[key]) acc[key] = [];
    acc[key].push(parseValue(item.value));
    return acc;
  }, {});

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <CheckCircle2 size={20} color="#10b981" />
            <h3>Resultados de Extracción</h3>
          </div>
          <button onClick={onClose} className={styles.btnClose}>
            <X size={18} />
          </button>
        </div>

        <div className={styles.content}>
          {Object.entries(grouped).map(([fieldName, values]) => {
            // Determinar si este campo es imagen
            const firstVal = values[0];
            const isImage = firstVal?.url && isImageUrl(firstVal.url);

            return (
              <div key={fieldName} className={styles.fieldSection}>
                <div className={styles.fieldSectionLabel}>{fieldName}</div>

                {isImage ? (
                  /* ── Mostrar imagen ── */
                  <div className={styles.imageGrid}>
                    {values.map((v, i) => (
                      <img
                        key={i}
                        src={v.url}
                        alt={fieldName}
                        className={styles.previewImage}
                      />
                    ))}
                  </div>
                ) : (
                  /* ── Mostrar texto / links ── */
                  <div className={styles.valueList}>
                    {values.map((v, i) => (
                      <div key={i} className={styles.valueRow}>
                        {v.titulo && (
                          <span className={styles.valueText}>{v.titulo}</span>
                        )}
                        {v.url && !isImageUrl(v.url) && (
                          <a
                            href={v.url}
                            target="_blank"
                            rel="noreferrer"
                            className={styles.link}
                          >
                            <ExternalLink size={11} />
                            Ver enlace
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className={styles.footer}>
          <button onClick={onClose} className={styles.btnDone}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExecutionModal;