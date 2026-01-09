import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { initialLeagueState, type LeagueState } from "./types";
import { leagueReducer, type LeagueAction } from "./reducer";
import { loadLeagueState, saveLeagueState } from "./storage";

type LeagueContextValue = {
    state: LeagueState;
    dispatch: React.Dispatch<LeagueAction>;
};

const LeagueContext = createContext<LeagueContextValue | null>(null);

export function LeagueProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(leagueReducer, initialLeagueState, () => loadLeagueState());

    useEffect(() => {
        saveLeagueState(state);
    }, [state]);

    const value = useMemo(() => ({ state, dispatch }), [state]);

    return <LeagueContext.Provider value={value}>{children}</LeagueContext.Provider>;
}

export function useLeague() {
    const ctx = useContext(LeagueContext);
    if (!ctx) throw new Error("useLeague must be used inside <LeagueProvider>");
    return ctx;
}
