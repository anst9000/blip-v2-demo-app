/** The packages as the backend returns them (GET /paket): two lists of file names */
export interface PaketSvar {
    /** The rpm packages, e.g. "ci-bot" */
    rpmFilnamnLista: string[];
    /** Side packages that are not rpm packages, e.g. "CID_Pok_WLSCONF.1015.tar" */
    sidopaketFilnamnLista: string[];
}

/** One package as a row in a list. The id is only for the table; it is not searched. */
export interface PaketRad {
    id: number;
    filnamn: string;
}

/** Turns a list of file names into rows, numbered in the order they came */
export function tillPaketRader(filnamn: string[]): PaketRad[] {
    return filnamn.map((namn, index) => ({ id: index + 1, filnamn: namn }));
}

/** Which list a package is in; also the type part of its page's address */
export type PaketTyp = "rpm" | "sidopaket";

/**
 * One time a package was part of an application version, as the backend
 * returns it (GET /paket/{typ}/{filnamn}/applikationer). The field names are
 * the backend's, "commitedBy" included. Timestamps are local ISO times
 * without a time zone, e.g. "2023-05-12T09:20:45.987".
 */
export interface PaketForekomst {
    applikation: string;
    applikationId: number;
    applikationsVersion: string;
    commitId: string;
    commitedBy: string;
    /** Subsystem code, e.g. "ABC" */
    delsystem: string;
    leveransByggTidpunkt: string;
    /** E.g. "NORMAL" or "PROD_APPROVED" */
    leveransStatus: string;
    /** Employee number of who promoted it */
    promotadAv: string;
    promotionRepository: string;
    promotionTidpunkt: string;
    /** YYYYMMDDNN, e.g. "2023050010" */
    releaseId: string;
    rpmpaketEtikett: string;
    rpmpaketStatus: string;
    rpmpaketVersion: string;
    sourceBranch: string;
    sourceRepository: string;
    status: string;
}

/** A PaketForekomst with an id for the table (its place in the response) */
export interface PaketForekomstRad extends PaketForekomst {
    id: number;
}
