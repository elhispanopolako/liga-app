export type Id = string;

export type Team = {
    id: Id;
    name: string;
    createdAt: number;
};
export type ScoringRules = {
    win: number;   // domyślnie 3
    draw: number;  // domyślnie 1
    loss: number;  // domyślnie 0
};
export type WalkoverRules = {
    enabled: boolean;
    winnerGoals: number; // domyślnie 3
    loserGoals: number;  // domyślnie 0
};
export type LeagueSettings = {
    scoring: ScoringRules;
    walkover: WalkoverRules;
};

export type Match = {
    id: Id;
    round: number;
    homeTeamId: Id;
    awayTeamId: Id;
    homeScore: number | null;
    awayScore: number | null;
    played: boolean;
    playedAt: number | null;
    isWalkover: boolean;
    walkoverWinner: "home" | "away" | null;
};

export type LeagueState = {
    teams: Team[];
    matches: Match[];
    settings: LeagueSettings;

};

export const initialLeagueState: LeagueState = {
    teams: [],
    matches: [],
    settings: {
        scoring: { win: 3, draw: 1, loss: 0 },
        walkover: { enabled: true, winnerGoals: 3, loserGoals: 0 },
    },
};
