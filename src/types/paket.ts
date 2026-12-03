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
