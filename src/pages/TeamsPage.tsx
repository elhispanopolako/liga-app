import { useState } from "react";
import { useLeague } from "../league/LeagueContext";

export default function TeamsPage() {
    const { state, dispatch } = useLeague();
    const [name, setName] = useState("");

    return (
        <div>
            <h2>Drużyny</h2>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    dispatch({ type: "team/add", payload: { name } });
                    setName("");
                }}
                style={{ display: "flex", gap: 8, marginBottom: 12 }}
            >
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nazwa drużyny"
                />
                <button type="submit">Dodaj</button>
            </form>

            <p>Łącznie: {state.teams.length}</p>

            <ul>
                {state.teams.map((t) => (
                    <li key={t.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span>{t.name}</span>
                        <button onClick={() => dispatch({ type: "team/remove", payload: { id: t.id } })}>
                            Usuń
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
