import { getJson, useHttpBackend } from "../api/http";
import { demoBackend } from "../mock/demoBackend";
import { tillPaketRader, type PaketRad, type PaketSvar } from "../types/paket";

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
};
