interface ImportMetaEnv {
    /** Base URL of the backend API, e.g. "https://blip.example.se/api". Default: none, the demo data in the browser is used */
    readonly VITE_API_URL?: string;
    /**
     * Address of an application's page in the other internal system, with "{id}"
     * where the application's id goes. Default: a mock page in this app.
     */
    readonly VITE_INTERNT_SYSTEM_URL?: string;
    /**
     * Address of a package's page in the other internal system, with "{id}"
     * where the package's id goes. Default: a mock page in this app.
     */
    readonly VITE_INTERNT_SYSTEM_PAKET_URL?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
