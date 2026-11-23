import { getJson, getJsonOrUndefined, useHttpBackend } from "../api/http";
import { demoBackend } from "../mock/demoBackend";
import type { Leverans } from "../types/leverans";

export const leveransRepository = {
    /** All deliveries, newest first */
    getAll(): Promise<Leverans[]> {
        return useHttpBackend ? getJson<Leverans[]>("/leveranser") : demoBackend.leveranser();
    },

    /** The deliveries that include the given application, newest first */
    getForApplication(applikationId: number): Promise<Leverans[]> {
        return useHttpBackend
            ? getJson<Leverans[]>(`/leveranser?applikation=${encodeURIComponent(applikationId)}`)
            : demoBackend.leveranser(applikationId);
    },

    /** Resolves to `undefined` when no delivery has the given id */
    getById(id: number): Promise<Leverans | undefined> {
        return useHttpBackend ? getJsonOrUndefined<Leverans>(`/leveranser/${id}`) : demoBackend.leverans(id);
    },
};
