<script setup lang="ts">
import { computed } from "vue";
import { type LocationQuery, useRoute, useRouter } from "vue-router";
import { defineTableColumns } from "@fkui/vue";
import PaginatedList from "../components/PaginatedList.vue";
import TabList from "../components/TabList.vue";
import { paketRepository } from "../repositories/paketRepository";
import type { PaketRad } from "../types/paket";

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

/* More columns go here when the backend has more fields for a package */
const rpmColumns = defineTableColumns<PaketRad>([{ header: "RPM-paket", key: "filnamn", type: "text" }]);
const sidopaketColumns = defineTableColumns<PaketRad>([{ header: "Sidopaket", key: "filnamn", type: "text" }]);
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
