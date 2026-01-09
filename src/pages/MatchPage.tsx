import { useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useLeague } from "../league/LeagueContext";
import { useEffect } from "react";


export default function MatchPage() {
    const { matchId } = useParams();
    const { state, dispatch } = useLeague();
    const navigate = useNavigate();
    const match = state.matches.find((m) => m.id === matchId);
    const [isWalkoverMode, setIsWalkoverMode] = useState<boolean>(false);
    const [walkoverWinner, setWalkoverWinner] = useState<"home" | "away">("home");




    const teamsById = useMemo(() => {
        return new Map(state.teams.map((t) => [t.id, t.name] as const));
    }, [state.teams]);

    const [homeScore, setHomeScore] = useState<string>(match?.homeScore?.toString() ?? "");
    const [awayScore, setAwayScore] = useState<string>(match?.awayScore?.toString() ?? "");

    if (!match) {
        return (
            <div>
                <h2>Mecz</h2>
                <p>Nie znaleziono meczu.</p>
                <Link to="/schedule">Wróć do terminarza</Link>
            </div>
        );
    }
    useEffect(() => {
        setIsWalkoverMode(match.isWalkover);
        setWalkoverWinner(match.walkoverWinner ?? "home");
    }, [match.id]);
    const homeName = teamsById.get(match.homeTeamId) ?? "???";
    const awayName = teamsById.get(match.awayTeamId) ?? "???";

    function parseScore(v: string): number | null {
        if (v.trim() === "") return null;
        const n = Number(v);
        if (!Number.isFinite(n) || n < 0) return null;
        return Math.floor(n);
    }

    return (
        <div>
            <h2>Mecz</h2>
            <p>
                Kolejka: <strong>{match.round}</strong>
            </p>

            <h3 style={{ marginTop: 10 }}>
                {homeName} vs {awayName}
            </h3>

            <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 12 }}>
                <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={homeScore}
                    onChange={(e) => {
                        const v = e.target.value.replace(/\D+/g, "");
                        setHomeScore(v);
                    }}
                    placeholder="Gospodarze"
                    style={{ width: 120 }}
                />
                <span>:</span>
                <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={awayScore}
                    onChange={(e) => {
                        const v = e.target.value.replace(/\D+/g, "");
                        setAwayScore(v);
                    }}
                    placeholder="Goście"
                    style={{ width: 120 }}
                />
            </div>

            {state.settings.walkover.enabled && (
                <div style={{ marginTop: 14, padding: 10, border: "1px solid #ddd", borderRadius: 8 }}>
                    <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <input
                            type="checkbox"
                            checked={isWalkoverMode}
                            onChange={(e) => setIsWalkoverMode(e.target.checked)}
                        />
                        <strong>Walkower</strong>
                    </label>

                    {isWalkoverMode && (
                        <>
                            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 10 }}>
                                <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                    Zwycięzca:
                                    <select value={walkoverWinner} onChange={(e) => setWalkoverWinner(e.target.value as "home" | "away")}>
                                        <option value="home">{homeName}</option>
                                        <option value="away">{awayName}</option>
                                    </select>
                                </label>

                                <button
                                    type="button"
                                    onClick={() => {
                                        dispatch({ type: "match/setWalkover", payload: { id: match.id, winner: walkoverWinner } });
                                        navigate("/schedule");
                                    }}
                                >
                                    Zapisz walkower
                                </button>
                            </div>

                            <small style={{ display: "block", marginTop: 6 }}>
                                Ustawi wynik na {state.settings.walkover.winnerGoals}:{state.settings.walkover.loserGoals}.
                            </small>
                        </>
                    )}
                </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                {!isWalkoverMode && (

                    <button
                        onClick={() => {
                            dispatch({
                                type: "match/setScore",
                                payload: {
                                    id: match.id,
                                    homeScore: parseScore(homeScore),
                                    awayScore: parseScore(awayScore),
                                },
                            });
                            navigate("/schedule");
                        }}

                    >
                        Zapisz wynik
                    </button>
                )}


                <button
                    onClick={() => {
                        setHomeScore("");
                        setAwayScore("");
                        dispatch({
                            type: "match/setScore",
                            payload: { id: match.id, homeScore: null, awayScore: null },
                        });
                    }}
                >
                    Wyczyść wynik
                </button>

                <Link to="/schedule" style={{ alignSelf: "center" }}>
                    Wróć do terminarza
                </Link>
            </div>
        </div>
    );
}
