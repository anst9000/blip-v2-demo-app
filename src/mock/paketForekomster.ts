/*
 * Made-up answers for GET /paket/{typ}/{filnamn}/applikationer: the
 * application versions a package has been part of. The rows are built from
 * the package name with a seeded random generator, so the same package always
 * gets the same rows, and they use real applications from applikationer.json.
 */
import type { ApplikationerSvar } from "../types/applikation";
import type { PaketForekomst } from "../types/paket";

/** A small seeded random generator (mulberry32), returns 0 <= x < 1 */
function createRandom(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** A number from a text (FNV-1a), used as the seed */
function hash(text: string): number {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
        h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    }
    return h >>> 0;
}

const PERSONER = [
    "alice.smith", "bob.johnson", "carla.wang", "david.lee", "eva.martin", "frank.ny", "gunnar.berg",
    "hanna.lind", "ivo.nord", "johanna.ek", "karl.holm", "lena.sjoberg", "mats.ahl", "nora.falk",
];
const ETIKETTER = ["alpha", "beta", "gamma", "delta", "main", "stable"];
const MANADER = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function pad(n: number, length = 2): string {
    return String(n).padStart(length, "0");
}

/** A local ISO time without a time zone, with milliseconds, like the backend's */
function isoTid(date: Date): string {
    return (
        `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
        `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`
    );
}

export function paketForekomster(filnamn: string, svar: ApplikationerSvar, today = new Date()): PaketForekomst[] {
    const random = createRandom(hash(filnamn));
    const pick = <T>(list: T[]): T => list[Math.floor(random() * list.length)];
    const between = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));

    const alla = svar.flatMap((grupp) =>
        grupp.applikationerna.map((applikation) => ({ ...applikation, delsystem: grupp.id })),
    );
    /* Applications whose subsystem code is in the package name come first, e.g. "fk-abc_..." */
    const namn = filnamn.toUpperCase();
    const forst = alla.filter((applikation) => new RegExp(`(^|[^A-Z])${applikation.delsystem}([^A-Z]|$)`).test(namn));
    const ovriga = alla.filter((applikation) => !forst.includes(applikation));

    const antalApplikationer = between(1, 5);
    const valda = forst.slice(0, antalApplikationer);
    while (valda.length < antalApplikationer) {
        const kandidat = pick(ovriga);
        if (!valda.includes(kandidat)) {
            valda.push(kandidat);
        }
    }

    const rader: PaketForekomst[] = [];
    for (const applikation of valda) {
        const antalVersioner = between(Math.max(1, Math.ceil(3 / antalApplikationer)), Math.floor(25 / antalApplikationer));
        const etikett = pick(ETIKETTER);
        const repo = `git/${applikation.namn.toLowerCase().replaceAll("_", "-")}`;
        let [major, minor, patch] = [between(1, 6), between(0, 9), between(0, 9)];
        let rpmPatch = between(0, 5);
        /* Newest first: start a few weeks back and step back 2-12 weeks per version */
        const tid = new Date(today.getTime() - between(3, 40) * 86_400_000);

        for (let i = 0; i < antalVersioner; i++) {
            tid.setHours(between(7, 17), between(0, 59), between(0, 59), between(0, 999));
            const byggd = new Date(tid);
            const promotad = new Date(tid.getTime() + between(2, 20) * 60_000 + between(0, 59_999));
            const prodGodkand = random() < 0.3;
            const version = `${major}.${minor}.${patch}`;

            rader.push({
                applikation: applikation.namn,
                applikationId: applikation.id,
                applikationsVersion: version,
                commitId: Array.from({ length: 40 }, () => "0123456789abcdef"[Math.floor(random() * 16)]).join(""),
                commitedBy: pick(PERSONER),
                delsystem: applikation.delsystem,
                leveransByggTidpunkt: isoTid(byggd),
                leveransStatus: prodGodkand ? "PROD_APPROVED" : "NORMAL",
                promotadAv: String(between(10_000_000, 99_999_999)),
                promotionRepository: prodGodkand ? "repo-prod" : pick(["repo-dev", "repo-staging", "repo-staging"]),
                promotionTidpunkt: isoTid(promotad),
                releaseId: `${byggd.getFullYear()}${pad(byggd.getMonth() + 1)}00${pad(between(1, 30))}`,
                rpmpaketEtikett: etikett,
                rpmpaketStatus: random() < 0.9 ? "NORMAL" : "DEPRECATED",
                rpmpaketVersion: `${version}-${rpmPatch}`,
                sourceBranch: `release/${MANADER[byggd.getMonth()]}-${byggd.getFullYear()}`,
                sourceRepository: repo,
                status: "NORMAL",
            });

            /* The version before this one */
            if (patch > 0 && random() < 0.6) {
                patch -= between(1, Math.min(patch, 3));
            } else if (minor > 0) {
                minor -= 1;
                patch = between(0, 9);
            } else if (major > 1) {
                major -= 1;
                minor = between(3, 9);
                patch = between(0, 9);
            } else {
                patch += 1; // ran out of lower versions; keep them unique anyway
            }
            rpmPatch = Math.max(0, rpmPatch - between(0, 1));
            tid.setTime(tid.getTime() - between(14, 84) * 86_400_000);
        }
    }

    return rader.sort((a, b) => b.promotionTidpunkt.localeCompare(a.promotionTidpunkt));
}
