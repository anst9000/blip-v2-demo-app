/*
 * The demo data, served in the browser. Used when VITE_API_URL is not set (see
 * src/api/http.ts), so the app needs no backend: it works with `vite dev`,
 * `vite preview` or any static file server.
 *
 * It gives the same data and filters as the HTTP endpoints the repositories
 * call. The data is loaded lazily, generated once, and every answer is delayed
 * to feel like a network.
 */
import { HttpError } from "../api/http";
import type { ApplikationerSvar } from "../types/applikation";
import type { ApplikationsVersion, Leverans } from "../types/leverans";
import type { PaketSvar } from "../types/paket";

const DELAY_MS = 300;

interface DemoData {
    applikationer: ApplikationerSvar;
    paket: PaketSvar;
    versioner: Map<number, ApplikationsVersion[]>;
    leveranser: Leverans[];
}

let loading: Promise<DemoData> | undefined;

function loadData(): Promise<DemoData> {
    loading ??= (async () => {
        const [applikationer, paket, { generate }] = await Promise.all([
            import("./data/applikationer.json"),
            import("./data/paket.json"),
            import("./generate"),
        ]);
        const svar = applikationer.default as ApplikationerSvar;
        return { applikationer: svar, paket: paket.default, ...generate(svar) };
    })().catch((e: unknown) => {
        // Let the next call try again, e.g. after a dropped network
        loading = undefined;
        throw e;
    });
    return loading;
}

function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Picks an answer from the data after the delay. The answer is a deep copy,
 * like a parsed HTTP response, so callers cannot change the shared data.
 */
async function answer<T>(pick: (data: DemoData) => T): Promise<T> {
    const data = await loadData();
    await delay(DELAY_MS);
    const picked = pick(data);
    return picked === undefined ? picked : structuredClone(picked);
}

export const demoBackend = {
    /** Like GET /applikationer */
    applikationer(): Promise<ApplikationerSvar> {
        return answer((data) => data.applikationer);
    },

    /** Like GET /applikationer/:id/versioner; throws HttpError 404 for an unknown application */
    async versioner(applikationId: number): Promise<ApplikationsVersion[]> {
        const found = await answer((data) => data.versioner.get(applikationId));
        if (!found) {
            throw new HttpError(404, `Applikation ${applikationId} finns inte`);
        }
        return found;
    },

    /** Like GET /leveranser?applikation=:id */
    leveranser(applikationId: number): Promise<Leverans[]> {
        return answer((data) =>
            data.leveranser.filter((leverans) => leverans.applikationer.some((app) => app.id === applikationId)),
        );
    },

    /** Like GET /paket */
    paket(): Promise<PaketSvar> {
        return answer((data) => data.paket);
    },
};
