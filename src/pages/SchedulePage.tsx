import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useLeague } from "../league/LeagueContext";
import { generateRoundRobinMatches } from "../league/schedule";

export default function SchedulePage() {
    const { state, dispatch } = useLeague();
    const [legs, setLegs] = useState<1 | 2>(1);

    const canGenerate = state.teams.length >= 2;

    const roundsCount = useMemo(() => {
        const n = state.teams.length;
        if (n < 2) return 0;
        const withBye = n % 2 === 1 ? n + 1 : n;
        const perLeg = withBye - 1;
        return legs === 1 ? perLeg : perLeg * 2;
    }, [state.teams.length, legs]);

    const teamsById = useMemo(() => {
        const map = new Map(state.teams.map((t) => [t.id, t.name] as const));
        return map;
    }, [state.teams]);

    const matchesByRound = useMemo(() => {
        const map = new Map<number, typeof state.matches>();
        for (const m of state.matches) {
            const arr = map.get(m.round) ?? [];
            arr.push(m);
            map.set(m.round, arr);
        }
        return [...map.entries()].sort((a, b) => a[0] - b[0]);
    }, [state.matches]);

    return (
        <div>
            <h2>Terminarz</h2>

            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <span>Tryb:</span>
                    <select value={legs} onChange={(e) => setLegs(Number(e.target.value) as 1 | 2)}>
                        <option value={1}>1 runda</option>
                        <option value={2}>Runda + rewanż</option>
                    </select>
                </label>

                <button
                    disabled={!canGenerate}
                    onClick={() => {
                        const matches = generateRoundRobinMatches(state.teams, legs);
                        dispatch({ type: "matches/set", payload: { matches } });
                    }}
                >
                    Generuj terminarz
                </button>

                <button
                    disabled={state.matches.length === 0}
                    onClick={() => dispatch({ type: "matches/set", payload: { matches: [] } })}
                >
                    Wyczyść terminarz
                </button>
            </div>

            {!canGenerate && <p style={{ marginTop: 12 }}>Dodaj co najmniej 2 drużyny, aby wygenerować terminarz.</p>}

            {canGenerate && state.matches.length === 0 && (
                <p style={{ marginTop: 12 }}>
                    Masz {state.teams.length} drużyn — po wygenerowaniu będzie {roundsCount} kolejek.
                </p>
            )}

            {state.matches.length > 0 && (
                <div style={{ marginTop: 16 }}>
                    {matchesByRound.map(([round, ms]) => (
                        <div key={round} style={{ marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid #ddd" }}>
                            <h3 style={{ margin: "8px 0" }}>Kolejka {round}</h3>
                            <ul style={{ paddingLeft: 18 }}>
                                {ms.map((m) => {
                                    const home = teamsById.get(m.homeTeamId) ?? "???";
                                    const away = teamsById.get(m.awayTeamId) ?? "???";
                                    const score = m.played ? `${m.homeScore} : ${m.awayScore}` : "— : —";

                                    return (
                                        <li key={m.id} style={{ marginBottom: 6 }}>
                                            <Link to={`/match/${m.id}`} style={{ marginRight: 8 }}>
                                                {home} vs {away}
                                            </Link>
                                            <strong>{score}</strong>
                                            {!m.played && <span> (nie rozegrany)</span>}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
