import { type LeagueState, initialLeagueState } from "./types";

const STORAGE_KEY = "liga-app:v1";

export function loadLeagueState(): LeagueState {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return initialLeagueState;

        const parsed = JSON.parse(raw) as LeagueState;

        // Minimalna walidacja kształtu:
        if (!parsed || !Array.isArray(parsed.teams) || !Array.isArray(parsed.matches)) {
            return initialLeagueState;
        }
        return parsed;
    } catch {
        return initialLeagueState;
    }
}

export function saveLeagueState(state: LeagueState) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Ignorujemy błędy (np. brak miejsca / tryb prywatny)
    }
}
