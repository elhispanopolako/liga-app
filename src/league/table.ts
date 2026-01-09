import type { LeagueState, Id, Match } from "./types";

export type FormItem = {
    matchId: Id;
    result: "W" | "D" | "L";
    tooltip: string; // tekst do podglądu na hover
};

export type TableRow = {
    teamId: Id;
    teamName: string;

    mp: number;
    w: number;
    d: number;
    l: number;

    gf: number;
    ga: number;
    gd: number;

    pts: number;

    formLast5: FormItem[];
};

function sortMatchesNewestFirst(a: Match, b: Match) {
    // Preferuj playedAt, fallback na round
    const ta = a.playedAt ?? 0;
    const tb = b.playedAt ?? 0;
    if (tb !== ta) return tb - ta;
    return b.round - a.round;
}

export function computeTable(state: LeagueState): TableRow[] {
    const { teams, matches, settings } = state;

    const nameById = new Map(teams.map((t) => [t.id, t.name] as const));

    const rows = new Map<Id, TableRow>();
    for (const t of teams) {
        rows.set(t.id, {
            teamId: t.id,
            teamName: t.name,
            mp: 0,
            w: 0,
            d: 0,
            l: 0,
            gf: 0,
            ga: 0,
            gd: 0,
            pts: 0,
            formLast5: [],
        });
    }

    // Statystyki + forma
    // 1) Statystyki (jak wcześniej)
    for (const m of matches) {
        if (!m.played || m.homeScore === null || m.awayScore === null) continue;

        const home = rows.get(m.homeTeamId);
        const away = rows.get(m.awayTeamId);
        if (!home || !away) continue;

        home.mp += 1;
        away.mp += 1;

        home.gf += m.homeScore;
        home.ga += m.awayScore;

        away.gf += m.awayScore;
        away.ga += m.homeScore;

        if (m.homeScore > m.awayScore) {
            home.w += 1;
            away.l += 1;
            home.pts += settings.scoring.win;
            away.pts += settings.scoring.loss;
        } else if (m.homeScore < m.awayScore) {
            away.w += 1;
            home.l += 1;
            away.pts += settings.scoring.win;
            home.pts += settings.scoring.loss;
        } else {
            home.d += 1;
            away.d += 1;
            home.pts += settings.scoring.draw;
            away.pts += settings.scoring.draw;
        }
    }

    // 2) Forma: zbieramy mecze per drużyna, sortujemy od najnowszych i bierzemy 5
    const playedMatches = matches
        .filter((m) => m.played && m.homeScore !== null && m.awayScore !== null)
        .slice()
        .sort(sortMatchesNewestFirst);

    for (const team of teams) {
        const teamRow = rows.get(team.id);
        if (!teamRow) continue;

        const last5: FormItem[] = [];

        for (const m of playedMatches) {
            const isHome = m.homeTeamId === team.id;
            const isAway = m.awayTeamId === team.id;
            if (!isHome && !isAway) continue;

            const homeName = nameById.get(m.homeTeamId) ?? "???";
            const awayName = nameById.get(m.awayTeamId) ?? "???";

            const hs = m.homeScore!;
            const as = m.awayScore!;

            let result: "W" | "D" | "L";
            if (hs === as) {
                result = "D";
            } else {
                const teamWon = (isHome && hs > as) || (isAway && as > hs);
                result = teamWon ? "W" : "L";
            }

            const walk = m.isWalkover ? " (walkower)" : "";
            const tooltip = `Kolejka ${m.round}: ${homeName} ${hs}:${as} ${awayName}${walk}`;

            last5.push({
                matchId: m.id,
                result,
                tooltip,
            });

            if (last5.length >= 5) break;
        }

        teamRow.formLast5 = last5;
    }

    const out = [...rows.values()].map((r) => ({ ...r, gd: r.gf - r.ga }));

    // Sort: Pts desc, GD desc, GF desc, nazwa asc
    out.sort((a, b) => {
        if (b.pts !== a.pts) return b.pts - a.pts;
        if (b.gd !== a.gd) return b.gd - a.gd;
        if (b.gf !== a.gf) return b.gf - a.gf;
        return a.teamName.localeCompare(b.teamName, "pl");
    });

    return out;
}
