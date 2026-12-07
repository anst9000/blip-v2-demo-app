import { getJson, getJsonOrUndefined, useHttpBackend } from "../api/http";
import { demoBackend } from "../mock/demoBackend";
import {
    tillPaketRader,
    type PaketForekomst,
    type PaketForekomstRad,
    type PaketRad,
    type PaketSvar,
    type PaketTyp,
} from "../types/paket";

/** The response as it comes, two lists of file names */
function getAll(): Promise<PaketSvar> {
    return useHttpBackend ? getJson<PaketSvar>("/paket") : demoBackend.paket();
}

export const paketRepository = {
    getAll,

    /** The rpm packages as rows */
    async getRpmRows(): Promise<PaketRad[]> {
        return tillPaketRader((await getAll()).rpmFilnamnLista);
    },

    /** The side packages as rows */
    async getSidopaketRows(): Promise<PaketRad[]> {
        return tillPaketRader((await getAll()).sidopaketFilnamnLista);
    },

    /**
     * The application versions the package has been part of, newest first, as
     * rows with an id for the table. Resolves to `undefined` when there is no
     * such package.
     */
    async getForekomster(typ: PaketTyp, filnamn: string): Promise<PaketForekomstRad[] | undefined> {
        const rader = useHttpBackend
            ? await getJsonOrUndefined<PaketForekomst[]>(
                  `/paket/${typ}/${encodeURIComponent(filnamn)}/applikationer`,
              )
            : await demoBackend.paketForekomster(typ, filnamn);
        return rader?.map((rad, index) => ({ ...rad, id: index + 1 }));
    },
};
