/*
 * Links to an application's or a package's page in another internal system.
 * The addresses are set with VITE_INTERNT_SYSTEM_URL and
 * VITE_INTERNT_SYSTEM_PAKET_URL, where "{id}" is replaced by the application's
 * or package's id. Until the real addresses are set, the links go to a mock
 * page in this app (MockInternalSystemView).
 */

/** Name of the other system, used in the column header and link texts */
export const INTERNT_SYSTEM_NAMN = "Internt system";

const MOCK_URL = "/mock/internt-system/applikation/{id}";
const MOCK_PAKET_URL = "/mock/internt-system/paket/{id}";

const urlMall = import.meta.env.VITE_INTERNT_SYSTEM_URL || MOCK_URL;
const paketUrlMall = import.meta.env.VITE_INTERNT_SYSTEM_PAKET_URL || MOCK_PAKET_URL;

/** Puts the id in the address template */
function fillIn(mall: string, id: number): string {
    return mall.replaceAll("{id}", encodeURIComponent(String(id)));
}

/** The address of the application's page in the other system */
export function internSystemUrl(id: number, mall: string = urlMall): string {
    return fillIn(mall, id);
}

/** The address of the package's page in the other system */
export function internSystemPaketUrl(id: number, mall: string = paketUrlMall): string {
    return fillIn(mall, id);
}
