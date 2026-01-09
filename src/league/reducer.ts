import type { Id, LeagueState, Team, Match } from "./types";

export type LeagueAction =
    | { type: "team/add"; payload: { name: string } }
    | { type: "team/update"; payload: { id: Id; name: string } }
    | { type: "team/remove"; payload: { id: Id } }
    | { type: "teams/set"; payload: { teams: Team[] } }
    | { type: "matches/set"; payload: { matches: Match[] } }
    | { type: "match/setScore"; payload: { id: Id; homeScore: number | null; awayScore: number | null } }
    | { type: "settings/setScoring"; payload: { win: number; draw: number; loss: number } }
    | { type: "settings/setWalkoverRules"; payload: { enabled: boolean; winnerGoals: number; loserGoals: number } }
    | { type: "match/setWalkover"; payload: { id: Id; winner: "home" | "away" } };

function makeId(prefix: string) {
    // Node 18 + przeglądarka: crypto.randomUUID() jest zazwyczaj OK, ale robimy bezpieczny fallback
    const rnd =
        typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    return `${prefix}_${rnd}`;
}

export function leagueReducer(state: LeagueState, action: LeagueAction): LeagueState {
    switch (action.type) {
        case "team/add": {
            const name = action.payload.name.trim();
            if (!name) return state;

            const team: Team = { id: makeId("team"), name, createdAt: Date.now() };
            return { ...state, teams: [...state.teams, team] };
        }

        case "team/update": {
            const name = action.payload.name.trim();
            if (!name) return state;

            return {
                ...state,
                teams: state.teams.map((t) => (t.id === action.payload.id ? { ...t, name } : t)),
            };
        }

        case "team/remove": {
            const id = action.payload.id;
            return {
                ...state,
                teams: state.teams.filter((t) => t.id !== id),
                // usuń też mecze, w których ta drużyna występuje
                matches: state.matches.filter((m) => m.homeTeamId !== id && m.awayTeamId !== id),
            };
        }

        case "teams/set":
            return { ...state, teams: action.payload.teams };

        case "matches/set":
            return { ...state, matches: action.payload.matches };

        case "match/setScore": {
            const { id, homeScore, awayScore } = action.payload;
            const played = homeScore !== null && awayScore !== null;

            return {
                ...state,
                matches: state.matches.map((m) =>
                    m.id === id
                        ? {
                            ...m,
                            homeScore,
                            awayScore,
                            played,
                            playedAt: played ? Date.now() : null,
                            isWalkover: false,
                            walkoverWinner: null,
                        }
                        : m
                ),
            };
        }
        case "settings/setScoring": {
            const { win, draw, loss } = action.payload;
            // prosta walidacja: nieujemne liczby całkowite
            const norm = (x: number) => (Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);

            return {
                ...state,
                settings: {
                    ...state.settings,
                    scoring: { win: norm(win), draw: norm(draw), loss: norm(loss) },
                },
            };
        }

        case "settings/setWalkoverRules": {
            const { enabled, winnerGoals, loserGoals } = action.payload;
            const norm = (x: number) => (Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);

            return {
                ...state,
                settings: {
                    ...state.settings,
                    walkover: {
                        enabled: !!enabled,
                        winnerGoals: norm(winnerGoals),
                        loserGoals: norm(loserGoals),
                    },
                },
            };
        }

        case "match/setWalkover": {
            const { id, winner } = action.payload;
            const { winnerGoals, loserGoals } = state.settings.walkover;

            return {
                ...state,
                matches: state.matches.map((m) => {
                    if (m.id !== id) return m;

                    const homeScore = winner === "home" ? winnerGoals : loserGoals;
                    const awayScore = winner === "away" ? winnerGoals : loserGoals;

                    return {
                        ...m,
                        homeScore,
                        awayScore,
                        played: true,
                        playedAt: Date.now(),
                        isWalkover: true,
                        walkoverWinner: winner,
                    };
                }),
            };
        }

        default:
            return state;
    }
}
