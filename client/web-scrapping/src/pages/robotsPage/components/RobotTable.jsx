import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchRobots, deleteRobot } from "../../../features/robots/robotSlice";
import { executeRobot } from "../../../features/exucteRobots/executeRobotsSlice";
import {
    Trash2, Globe, AlertCircle, Loader2,
    Hash, Play, BotIcon
} from "lucide-react";
import ExecutionModal from "./ExecutionModal";
import LoadingOverlay from "./LoadingOverlay";
import styles from "../css/RobotTable.module.css";

const RobotTable = () => {
    const dispatch = useDispatch();

    const { user } = useSelector((s) => s.auth);
    const { items: robots, loading, error } = useSelector((s) => s.robots);
    const { executing } = useSelector((s) => s.executions);

    const [selectedResults, setSelectedResults] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const isAnyExecuting = Object.values(executing).some((v) => v === true);

    useEffect(() => {
        // Solo cargamos robots si hay usuario autenticado (token disponible)
        if (user?.id) {
            dispatch(fetchRobots());
        }
    }, [dispatch, user?.id]);


    const handleDelete = (id) => {
        if (window.confirm("¿Eliminar este robot?")) {
            dispatch(deleteRobot(id));
        }
    };

    const handleExecute = async (id) => {
        try {
            const action = await dispatch(executeRobot(id)).unwrap();
            setSelectedResults(action.results);
            setIsModalOpen(true);
        } catch (err) {
            console.error("Fallo en la ejecución:", err);
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedResults(null);
    };

    /* ── Estados ── */
    if (loading) {
        return (
            <div className={styles.stateContainer}>
                <Loader2 className={styles.loaderIcon} size={28} />
                <p className={styles.stateText}>Sincronizando base de datos...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.errorBanner}>
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                <span>Error: {String(error)}</span>
            </div>
        );
    }


    return (
        <div className={styles.wrapper}>
            {isAnyExecuting && (
                <LoadingOverlay message="El robot está extrayendo información..." />
            )}

            <div className={styles.tableCard}>
                <div className={styles.tableScroll}>
                    <table className={styles.table}>
                        <thead>
                            <tr className={styles.theadRow}>
                                <th className={styles.th}>Robot</th>
                                <th className={styles.th}>URL</th>
                                <th className={styles.th} style={{ textAlign: "center" }}>
                                    Selectores
                                </th>
                                <th className={styles.th} style={{ textAlign: "center" }}>
                                    Cron
                                </th>
                                <th className={styles.th} style={{ textAlign: "right" }}>
                                    Acciones
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {robots.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className={styles.emptyCell}>
                                        <div className={styles.emptyState}>
                                            <div className={styles.emptyIcon}>
                                                <BotIcon size={22} />
                                            </div>
                                            <p className={styles.emptyTitle}>Sin robots configurados</p>
                                            <p className={styles.emptySubtitle}>
                                                Crea tu primer extractor en el panel izquierdo
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                robots.map((robot) => {
                                    const busy = executing[robot.id];

                                    return (
                                        <tr key={robot.id} className={styles.robotRow}>
                                            {/* Nombre */}
                                            <td className={styles.td}>
                                                <div className={styles.robotName}>{robot.name}</div>
                                                <div className={styles.robotId}>
                                                    <span className={styles.idTag}>
                                                        {robot.id.split("-")[0]}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* URL */}
                                            <td className={styles.td}>
                                                <div className={styles.urlCell}>
                                                    <Globe size={12} style={{ flexShrink: 0, opacity: 0.5 }} />
                                                    <span
                                                        className={styles.urlText}
                                                        title={robot.url}
                                                    >
                                                        {robot.url}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Selectores */}
                                            <td className={styles.td} style={{ textAlign: "center" }}>
                                                <span className={styles.selectorBadge}>
                                                    <Hash size={10} />
                                                    {robot.selectors?.length ?? 0}
                                                </span>
                                            </td>

                                            {/* Cron */}
                                            <td className={styles.td} style={{ textAlign: "center" }}>
                                                {robot.cron_expression ? (
                                                    <span className={styles.selectorBadge}>
                                                        {robot.cron_expression}
                                                    </span>
                                                ) : (
                                                    <span style={{ fontSize: 11, color: "#2d3f55", fontStyle: "italic" }}>
                                                        manual
                                                    </span>
                                                )}
                                            </td>

                                            {/* Acciones */}
                                            <td className={styles.td} style={{ textAlign: "right" }}>
                                                <div className={styles.actionGroup}>
                                                    <button
                                                        className={styles.executeButton}
                                                        onClick={() => handleExecute(robot.id)}
                                                        disabled={busy}
                                                        title="Ejecutar ahora"
                                                    >
                                                        {busy ? (
                                                            <Loader2 className={styles.spin} size={14} />
                                                        ) : (
                                                            <Play size={14} fill="currentColor" />
                                                        )}
                                                    </button>

                                                    <button
                                                        className={styles.deleteButton}
                                                        onClick={() => handleDelete(robot.id)}
                                                        title="Eliminar robot"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <ExecutionModal results={selectedResults} onClose={closeModal} />
            )}
        </div>
    );
};

export default RobotTable;
