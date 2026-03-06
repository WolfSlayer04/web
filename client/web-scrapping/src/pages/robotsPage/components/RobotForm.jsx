import { useState } from "react";
import { useDispatch } from "react-redux";
import { createRobot } from "../../../features/robots/robotSlice";
import { Plus, X, Save } from "lucide-react";
import styles from "../css/RobotForm.module.css";
import AmazonPreviewSelector from "./AmazonPreviewSelector";

const RobotForm = () => {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: "",
    url: "",
    cron_expression: "",
    selectors: [{ field_name: "", css_selector: "" }],
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectorChange = (index, e) => {
    const updated = [...formData.selectors];
    updated[index][e.target.name] = e.target.value;
    setFormData({ ...formData, selectors: updated });
  };

  const addSelector = () => {
    setFormData({
      ...formData,
      selectors: [...formData.selectors, { field_name: "", css_selector: "" }],
    });
  };

  const removeSelector = (index) => {
    setFormData({
      ...formData,
      selectors: formData.selectors.filter((_, i) => i !== index),
    });
  };

  /** Recibe los selectores del AmazonPreviewSelector y los aplica al form */
  const handlePreviewApply = (chosen) => {
    setFormData((prev) => ({ ...prev, selectors: chosen }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.url ||
      formData.selectors.some((s) => !s.field_name || !s.css_selector)
    ) {
      alert("Rellena todos los campos obligatorios");
      return;
    }

    try {
      await dispatch(createRobot(formData)).unwrap();
      // Resetear formulario
      setFormData({
        name: "",
        url: "",
        cron_expression: "",
        selectors: [{ field_name: "", css_selector: "" }],
      });
    } catch (err) {
      console.error("❌ Error al crear robot:", err);
      alert("Error al guardar el robot.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>

      {/* ── Nombre del robot ── */}
      <div className={styles.fieldGroup}>
        <label className={styles.label}>
          Nombre del robot <span className={styles.required}>*</span>
        </label>
        <input
          className={styles.input}
          name="name"
          placeholder="Ej. Monitor de Precios Amazon"
          value={formData.name}
          onChange={handleChange}
          required
          autoComplete="off"
        />
      </div>

      {/* ── URL ── */}
      <div className={styles.fieldGroup}>
        <label className={styles.label}>
          URL de destino <span className={styles.required}>*</span>
        </label>
        <input
          className={`${styles.input} ${styles.inputMono}`}
          name="url"
          placeholder="https://amazon.com/dp/..."
          value={formData.url}
          onChange={handleChange}
          required
          autoComplete="off"
        />
      </div>

      {/* ── Preview inteligente de Amazon ── */}
      <AmazonPreviewSelector
        url={formData.url}
        onApply={handlePreviewApply}
      />

      {/* ── Expresión Cron ── */}
      <div className={styles.fieldGroup}>
        <label className={styles.label}>
          Cron expression
          <span className={styles.optional}> (opcional)</span>
        </label>
        <input
          className={`${styles.input} ${styles.inputMono}`}
          name="cron_expression"
          placeholder="0 12 * * *"
          value={formData.cron_expression}
          onChange={handleChange}
        />
      </div>

      {/* ── Divider ── */}
      <div className={styles.sectionDivider}>
        <div className={styles.sectionDividerLine} />
        <span className={styles.sectionDividerLabel}>Selectores CSS</span>
        <div className={styles.sectionDividerLine} />
      </div>

      {/* ── Selectores ── */}
      <div className={styles.selectorsSection}>
        <div className={styles.selectorsSectionHeader}>
          <div className={styles.selectorsSectionLeft}>
            <span className={styles.sectionLabel}>Campos</span>
            <span className={styles.selectorCount}>{formData.selectors.length}</span>
          </div>
          <button type="button" onClick={addSelector} className={styles.btnAdd}>
            <Plus size={12} />
            Añadir
          </button>
        </div>

        <div className={styles.selectorsList}>
          {formData.selectors.map((sel, i) => (
            <div key={i} className={styles.selectorRow}>
              <span className={styles.rowIndex}>
                {String(i + 1).padStart(2, "0")}
              </span>

              <input
                className={styles.input}
                name="field_name"
                placeholder="Campo (ej. precio)"
                value={sel.field_name}
                onChange={(e) => handleSelectorChange(i, e)}
                style={{ flex: 1, minWidth: 0 }}
              />

              <input
                className={`${styles.input} ${styles.inputMono}`}
                name="css_selector"
                placeholder=".css-selector"
                value={sel.css_selector}
                onChange={(e) => handleSelectorChange(i, e)}
                style={{ flex: 1, minWidth: 0 }}
              />

              {formData.selectors.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSelector(i)}
                  className={styles.btnRemove}
                  title="Eliminar"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Guardar ── */}
      <button type="submit" className={styles.btnSave}>
        <Save size={15} />
        Guardar Robot
      </button>

    </form>
  );
};

export default RobotForm;