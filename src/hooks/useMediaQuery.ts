import { useEffect, useState } from "react";

export function useMediaQuery(query: string) {
    const [matches, setMatches] = useState(() => {
        if (typeof window === "undefined") return false;
        return window.matchMedia(query).matches;
    });

    useEffect(() => {
        const m = window.matchMedia(query);
        const handler = () => setMatches(m.matches);

        handler();
        // safari fallback
        if ("addEventListener" in m) m.addEventListener("change", handler);
        else m.addListener(handler);

        return () => {
            if ("removeEventListener" in m) m.removeEventListener("change", handler);
            else m.removeListener(handler);
        };
    }, [query]);

    return matches;
}
