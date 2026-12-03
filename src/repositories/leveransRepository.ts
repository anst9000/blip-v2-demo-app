import { getJson, useHttpBackend } from "../api/http";
import { demoBackend } from "../mock/demoBackend";
import type { Leverans } from "../types/leverans";

export const leveransRepository = {
    /** The deliveries that include the given application, newest first */
    getForApplication(applikationId: number): Promise<Leverans[]> {
        return useHttpBackend
            ? getJson<Leverans[]>(`/leveranser?applikation=${encodeURIComponent(applikationId)}`)
            : demoBackend.leveranser(applikationId);
    },
};
