import { getJson, getJsonOrUndefined, useHttpBackend } from "../api/http";
import { demoBackend } from "../mock/demoBackend";
import type { Subsystem } from "../types/subsystem";

export const subsystemRepository = {
    getAll(): Promise<Subsystem[]> {
        return useHttpBackend ? getJson<Subsystem[]>("/delsystem") : demoBackend.delsystem();
    },

    /** Resolves to `undefined` when no subsystem has the given id */
    getById(id: number): Promise<Subsystem | undefined> {
        return useHttpBackend ? getJsonOrUndefined<Subsystem>(`/delsystem/${id}`) : demoBackend.delsystemById(id);
    },
};
