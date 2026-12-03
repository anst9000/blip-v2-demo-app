import { getJson, useHttpBackend } from "../api/http";
import { demoBackend } from "../mock/demoBackend";
import type { Paket, PaketSvar } from "../types/paket";

/** The response as it comes, the two lists of packages */
function getAll(): Promise<PaketSvar> {
    return useHttpBackend ? getJson<PaketSvar>("/paket") : demoBackend.paket();
}

export const paketRepository = {
    getAll,

    /** The rpm packages */
    async getRpmRows(): Promise<Paket[]> {
        return (await getAll()).rpmPaketLista;
    },

    /** The side packages */
    async getSidopaketRows(): Promise<Paket[]> {
        return (await getAll()).sidopaketLista;
    },

    /**
     * Resolves to `undefined` when no package in either list has the given
     * id. The backend has no endpoint for one package, so the lists are searched.
     */
    async getById(id: number): Promise<Paket | undefined> {
        const { rpmPaketLista, sidopaketLista } = await getAll();
        return [...rpmPaketLista, ...sidopaketLista].find((paket) => paket.id === id);
    },
};
