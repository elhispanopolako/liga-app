import { useMemo, useState } from "react";
import { useLeague } from "../league/LeagueContext";
import { computeTable } from "../league/table";
import { Link } from "react-router-dom";
import { useMediaQuery } from "../hooks/useMediaQuery";


function onlyDigits(v: string) {
    return v.replace(/\D+/g, "");
}
function toIntOr0(v: string) {
    if (v === "") return 0;
    return Number(v);
}

export default function TablePage() {
    const { state, dispatch } = useLeague();
    const table = useMemo(() => computeTable(state), [state]);
    const [showSettings, setShowSettings] = useState(false);
    const isMobile = useMediaQuery("(max-width: 640px)");


    // Lokalny stan formularza ustawień (żeby nie dispatchować na każde kliknięcie)
    const [win, setWin] = useState(String(state.settings.scoring.win));
    const [draw, setDraw] = useState(String(state.settings.scoring.draw));
    const [loss, setLoss] = useState(String(state.settings.scoring.loss));

    const [walkEnabled, setWalkEnabled] = useState(state.settings.walkover.enabled);
    const [wGoals, setWGoals] = useState(String(state.settings.walkover.winnerGoals));
    const [lGoals, setLGoals] = useState(String(state.settings.walkover.loserGoals));

    return (
        <div>
            <h2>Tabela</h2>
            <div style={{ display: "flex", gap: 10, alignItems: "center", margin: "12px 0" }}>
                <button onClick={() => setShowSettings((v) => !v)}>
                    {showSettings ? "Ukryj ustawienia" : "Pokaż ustawienia"}
                </button>
            </div>
            {showSettings && (
                <div style={{ margin: "12px 0", padding: 12, border: "1px solid #ddd", borderRadius: 8 }}>
                    <h3 style={{ marginTop: 0 }}>Ustawienia</h3>

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                        <strong>Punktacja:</strong>

                        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            Wygrana
                            <input
                                value={win}
                                onChange={(e) => setWin(onlyDigits(e.target.value))}
                                inputMode="numeric"
                                style={{ width: 70 }}
                            />
                        </label>

                        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            Remis
                            <input
                                value={draw}
                                onChange={(e) => setDraw(onlyDigits(e.target.value))}
                                inputMode="numeric"
                                style={{ width: 70 }}
                            />
                        </label>

                        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            Porażka
                            <input
                                value={loss}
                                onChange={(e) => setLoss(onlyDigits(e.target.value))}
                                inputMode="numeric"
                                style={{ width: 70 }}
                            />
                        </label>

                        <button
                            onClick={() =>
                                dispatch({
                                    type: "settings/setScoring",
                                    payload: { win: toIntOr0(win), draw: toIntOr0(draw), loss: toIntOr0(loss) },
                                })
                            }
                        >
                            Zapisz punktację
                        </button>
                    </div>

                    <hr style={{ margin: "12px 0" }} />

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                        <strong>Walkower:</strong>

                        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            Włączony
                            <input type="checkbox" checked={walkEnabled} onChange={(e) => setWalkEnabled(e.target.checked)} />
                        </label>

                        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            Wynik zwycięzcy
                            <input
                                value={wGoals}
                                onChange={(e) => setWGoals(onlyDigits(e.target.value))}
                                inputMode="numeric"
                                style={{ width: 70 }}
                            />
                        </label>

                        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            Wynik przegranego
                            <input
                                value={lGoals}
                                onChange={(e) => setLGoals(onlyDigits(e.target.value))}
                                inputMode="numeric"
                                style={{ width: 70 }}
                            />
                        </label>

                        <button
                            onClick={() =>
                                dispatch({
                                    type: "settings/setWalkoverRules",
                                    payload: {
                                        enabled: walkEnabled,
                                        winnerGoals: toIntOr0(wGoals),
                                        loserGoals: toIntOr0(lGoals),
                                    },
                                })
                            }
                        >
                            Zapisz walkower
                        </button>
                    </div>
                </div>
            )}

            {state.teams.length === 0 ? (
                <p>Dodaj drużyny, aby zobaczyć tabelę.</p>
            ) : isMobile ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {table.map((r, idx) => (
                        <div
                            key={r.teamId}
                            style={{
                                border: "1px solid #ddd",
                                borderRadius: 12,
                                padding: 12,
                                display: "flex",
                                flexDirection: "column",
                                gap: 8,
                            }}
                        >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
                                <div style={{ display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap" }}>
                                    <strong style={{ fontSize: 16 }}>{idx + 1}. {r.teamName}</strong>
                                </div>
                                <div style={{ fontWeight: 800, fontSize: 16 }}>Pts: {r.pts}</div>
                            </div>

                            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                                <span><strong>MP</strong> {r.mp}</span>
                                <span><strong>W</strong> {r.w}</span>
                                <span><strong>D</strong> {r.d}</span>
                                <span><strong>L</strong> {r.l}</span>
                                <span><strong>GD</strong> {r.gd}</span>
                                <span><strong>GF</strong> {r.gf}</span>
                                <span><strong>GA</strong> {r.ga}</span>
                            </div>

                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                                <span style={{ fontWeight: 700, marginRight: 4 }}>Forma:</span>
                                {r.formLast5.length === 0 ? (
                                    <span style={{ opacity: 0.6 }}>—</span>
                                ) : (
                                    r.formLast5.map((f) => {
                                        const c = formColors(f.result);
                                        return (
                                            <Link
                                                key={f.matchId}
                                                to={`/match/${f.matchId}`}
                                                title={f.tooltip}
                                                style={{
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    width: 28,
                                                    height: 28,
                                                    borderRadius: 8,
                                                    textDecoration: "none",
                                                    fontWeight: 800,
                                                    fontSize: 12,
                                                    backgroundColor: c.background,
                                                    border: `1px solid ${c.border}`,
                                                    color: c.color,
                                                }}
                                            >
                                                {f.result}
                                            </Link>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr>
                            {["#", "Drużyna", "P", "W", "D", "L", "GF", "GA", "DIFF", "PKT", "Ostatnie 5"].map((h) => (
                                <th key={h} style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: "8px 6px" }}>
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {table.map((r, idx) => (
                            <tr key={r.teamId}>
                                <td style={{ padding: "6px" }}>{idx + 1}</td>
                                <td style={{ padding: "6px" }}>{r.teamName}</td>
                                <td style={{ padding: "6px" }}>{r.mp}</td>
                                <td style={{ padding: "6px" }}>{r.w}</td>
                                <td style={{ padding: "6px" }}>{r.d}</td>
                                <td style={{ padding: "6px" }}>{r.l}</td>
                                <td style={{ padding: "6px" }}>{r.gf}</td>
                                <td style={{ padding: "6px" }}>{r.ga}</td>
                                <td style={{ padding: "6px" }}>{r.gd}</td>
                                <td style={{ padding: "6px" }}>
                                    <strong>{r.pts}</strong>
                                </td>
                                <td style={{ padding: "6px" }}>
                                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                        {r.formLast5.length === 0 ? (
                                            <span style={{ opacity: 0.6 }}>—</span>
                                        ) : (
                                            r.formLast5.map((f) => (
                                                <Link
                                                    key={f.matchId}
                                                    to={`/match/${f.matchId}`}
                                                    title={f.tooltip} // hover podgląd meczu
                                                    style={{
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        width: 22,
                                                        height: 22,
                                                        borderRadius: 6,
                                                        textDecoration: "none",
                                                        fontWeight: 700,
                                                        fontSize: 12,
                                                        backgroundColor: formColors(f.result).background,
                                                        border: `1px solid ${formColors(f.result).border}`,
                                                        color: formColors(f.result).color,
                                                    }}
                                                >
                                                    {f.result}
                                                </Link>
                                            ))
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
function formColors(result: "W" | "D" | "L") {
    switch (result) {
        case "W":
            return {
                background: "#e6f4ea",
                border: "#2e7d32",
                color: "#2e7d32",
            };
        case "D":
            return {
                background: "#f2f2f2",
                border: "#757575",
                color: "#424242",
            };
        case "L":
            return {
                background: "#fdecea",
                border: "#c62828",
                color: "#c62828",
            };
    }
}
