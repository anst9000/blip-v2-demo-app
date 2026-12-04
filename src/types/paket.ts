/** One package as the backend returns it */
export interface Paket {
    /** Unique across both lists; used in the link to the other system */
    id: number;
    /** File name, e.g. "ci-bot" or "CID_Pok_WLSCONF.1015.tar" */
    filnamn: string;
    /**
     * Placeholder: a short code, for now the subsystem code the name starts
     * with (e.g. "CID"). What the field will really hold is not decided yet.
     */
    kod: string;
}

/** The packages as the backend returns them (GET /paket) */
export interface PaketSvar {
    /** The rpm packages, e.g. "ci-bot" */
    rpmFilnamnLista: Paket[];
    /** Side packages that are not rpm packages, e.g. "CID_Pok_WLSCONF.1015.tar" */
    sidopaketFilnamnLista: Paket[];
}
