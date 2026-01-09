import type { Match, Team } from "./types";

type Legs = 1 | 2;

function makeId(prefix: string) {
    const rnd =
        typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    return `${prefix}_${rnd}`;
}

/**
 * Round-robin "circle method".
 * Zwraca mecze z polami: round, homeTeamId, awayTeamId, played=false.
 * Dla nieparzystej liczby drużyn dodaje BYE (pauza) i pomija mecze z BYE.
 */
export function generateRoundRobinMatches(teams: Team[], legs: Legs): Match[] {
    if (teams.length < 2) return [];

    const teamIds = teams.map((t) => t.id);

    // BYE dla nieparzystej liczby
    const BYE = "__BYE__";
    const ids = [...teamIds];
    if (ids.length % 2 === 1) ids.push(BYE);

    const n = ids.length;
    const roundsPerLeg = n - 1;
    const half = n / 2;

    const matches: Match[] = [];

    // "circle method": zostaw 1 element, resztę rotuj
    const fixed = ids[0];
    let rotating = ids.slice(1);

    function addRound(roundNumber: number, pairings: Array<[string, string]>) {
        for (const [a, b] of pairings) {
            if (a === BYE || b === BYE) continue;

            matches.push({
                id: makeId("match"),
                round: roundNumber,
                homeTeamId: a,
                awayTeamId: b,
                homeScore: null,
                awayScore: null,
                played: false,
                playedAt: null,
                isWalkover: false,
                walkoverWinner: null,
            });
        }
    }

    // 1. noga (pierwsza runda)
    for (let round = 1; round <= roundsPerLeg; round++) {
        const left = [fixed, ...rotating.slice(0, half - 1)];
        const right = rotating.slice(half - 1).reverse();

        const pairings: Array<[string, string]> = [];

        for (let i = 0; i < half; i++) {
            const t1 = left[i];
            const t2 = right[i];

            // Drobna równowaga home/away: co rundę odwracamy pierwszy mecz
            // (dla stabilności i lepszej "symetrii")
            if (i === 0 && round % 2 === 0) pairings.push([t2, t1]);
            else pairings.push([t1, t2]);
        }

        addRound(round, pairings);

        // rotacja
        rotating = [rotating[rotating.length - 1], ...rotating.slice(0, rotating.length - 1)];
    }

    if (legs === 1) return matches;

    // 2. noga (rewanże) — te same pary, odwrócone home/away, rundy przesunięte
    const secondLeg: Match[] = matches.map((m) => ({
        ...m,
        id: makeId("match"),
        round: m.round + roundsPerLeg,
        homeTeamId: m.awayTeamId,
        awayTeamId: m.homeTeamId,
        homeScore: null,
        awayScore: null,
        played: false,
        playedAt: null,
        isWalkover: false,
        walkoverWinner: null,
    }));

    return [...matches, ...secondLeg];
}
