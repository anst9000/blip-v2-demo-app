<script setup lang="ts">
import { computed, h } from "vue";
import { type LocationQuery, useRoute, useRouter } from "vue-router";
import { defineTableColumns } from "@fkui/vue";
import NewWindowLink from "../components/NewWindowLink.vue";
import PaginatedList from "../components/PaginatedList.vue";
import TabList from "../components/TabList.vue";
import { paketRepository } from "../repositories/paketRepository";
import type { Paket } from "../types/paket";
import { INTERNT_SYSTEM_NAMN, internSystemPaketUrl } from "../utils/internSystem";

const route = useRoute();
const router = useRouter();

/* ---------- Tabs: rpm packages, or side packages ---------- */

type Tab = "rpm" | "sidopaket";

const tabs: Array<{ value: Tab; label: string }> = [
    { value: "rpm", label: "RPM-paket" },
    { value: "sidopaket", label: "Sidopaket" },
];

/**
 * The chosen tab, kept in the URL (?visa=sidopaket) so a link or "back" shows
 * the same tab. Switching keeps the search but drops the paging and sorting,
 * which belong to the list in the other tab.
 */
const tab = computed<Tab>({
    get: () => (route.query.visa === "sidopaket" ? "sidopaket" : "rpm"),
    set: (value) => {
        const query: LocationQuery = {};
        if (typeof route.query.sok === "string") {
            query.sok = route.query.sok;
        }
        if (value !== "rpm") {
            query.visa = value;
        }
        void router.replace({ query });
    },
});

/**
 * The same columns in both tabs; only the name column's header differs. More
 * columns go here when the backend has more fields for a package.
 */
function paketColumns(namnRubrik: string) {
    return defineTableColumns<Paket>([
        { header: namnRubrik, key: "filnamn", type: "text" },
        {
            /* The package's page in another internal system, opened in a new window */
            header: INTERNT_SYSTEM_NAMN,
            size: "shrink",
            render: (row) =>
                h(NewWindowLink, {
                    href: internSystemPaketUrl(row.id),
                    label: `Öppna ${row.filnamn} i ${INTERNT_SYSTEM_NAMN}`,
                }),
        },
        /* A placeholder; what "Kod" will hold is not decided yet */
        { header: "Kod", key: "kod", type: "text", size: "shrink" },
    ]);
}

const rpmColumns = paketColumns("RPM-paket");
const sidopaketColumns = paketColumns("Sidopaket");
</script>

<template>
    <h1>Paket</h1>
    <p>Påhittade paket: rpm-paket och sidopaket.</p>

    <tab-list v-model="tab" label="Visa paket" id-prefix="paket" :tabs />

    <div :id="`paket-panel-${tab}`" role="tabpanel" :aria-labelledby="`paket-tab-${tab}`">
        <paginated-list
            v-if="tab === 'rpm'"
            key="rpm"
            list-id="rpm-paket"
            :load="paketRepository.getRpmRows"
            :columns="rpmColumns"
            noun="rpm-paket"
            :row-links="false"
        />
        <paginated-list
            v-else
            key="sidopaket"
            list-id="sidopaket"
            :load="paketRepository.getSidopaketRows"
            :columns="sidopaketColumns"
            noun="sidopaket"
            :row-links="false"
        />
    </div>
</template>
