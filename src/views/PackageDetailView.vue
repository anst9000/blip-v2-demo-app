<script setup lang="ts">
/**
 * One package and every application version it has been part of
 * (GET /paket/{typ}/{filnamn}/applikationer), in two tabs: all occurrences as
 * a list, or grouped per application. The search is shared by both tabs.
 */
import { computed, h } from "vue";
import { type LocationQuery, useRoute, useRouter } from "vue-router";
import { defineTableColumns } from "@fkui/vue";
import BadgeCell from "../components/BadgeCell.vue";
import DetailPage from "../components/DetailPage.vue";
import LinkOrTextCell from "../components/LinkOrTextCell.vue";
import PackageOccurrenceGroupedTable from "../components/PackageOccurrenceGroupedTable.vue";
import PaginatedList from "../components/PaginatedList.vue";
import TabList from "../components/TabList.vue";
import { formatTidpunkt, leveransStatusBadge } from "../composables/formatters";
import { useResource } from "../composables/useResource";
import { applikationRepository } from "../repositories/applikationRepository";
import { paketRepository } from "../repositories/paketRepository";
import type { PaketForekomstRad, PaketTyp } from "../types/paket";

const props = defineProps<{ typ: PaketTyp; filnamn: string }>();

const route = useRoute();
const router = useRouter();

const typNamn = computed(() => (props.typ === "rpm" ? "RPM-paket" : "Sidopaket"));

const { data, loading, error } = useResource(
    () => paketRepository.getForekomster(props.typ, props.filnamn),
    () => [props.typ, props.filnamn],
);

/*
 * The ids of the applications that have a page here, so only those are
 * linked. Without the list (e.g. when it cannot be fetched) nothing is linked.
 */
const applikationer = useResource(async () => new Set((await applikationRepository.getRows()).map((rad) => rad.id)));

function applikationHref(applikationId: number): string | undefined {
    return applikationer.data.value?.has(applikationId)
        ? router.resolve({ name: "applikation", params: { id: applikationId } }).href
        : undefined;
}

/** Back to the Paket page, on this package's tab */
const backTo = computed(() => ({ name: "paket", query: props.typ === "sidopaket" ? { visa: "sidopaket" } : {} }));

/* ---------- Tabs: all occurrences, or grouped per application ---------- */

type Tab = "alla" | "per-applikation";

const tabs: Array<{ value: Tab; label: string }> = [
    { value: "alla", label: "Alla förekomster" },
    { value: "per-applikation", label: "Per applikation" },
];

/**
 * The chosen tab, kept in the URL (?visa=per-applikation). Switching keeps
 * the search but drops the list's paging and sorting.
 */
const tab = computed<Tab>({
    get: () => (route.query.visa === "per-applikation" ? "per-applikation" : "alla"),
    set: (value) => {
        const query: LocationQuery = {};
        if (typeof route.query.sok === "string") {
            query.sok = route.query.sok;
        }
        if (value !== "alla") {
            query.visa = value;
        }
        void router.replace({ query });
    },
});

/* ---------- The list of all occurrences ---------- */

const columns = defineTableColumns<PaketForekomstRad>([
    {
        header: "Applikation",
        key: "applikation",
        render: (row) => h(LinkOrTextCell, { text: row.applikation, href: applikationHref(row.applikationId) }),
    },
    { header: "Delsystem", key: "delsystem", type: "text", size: "shrink" },
    { header: "Applikationsversion", key: "applikationsVersion", type: "text", size: "shrink" },
    { header: "RPM-version", key: "rpmpaketVersion", type: "text", size: "shrink" },
    { header: "Release", key: "releaseId", type: "text", size: "shrink" },
    {
        header: "Leveransstatus",
        key: "leveransStatus",
        size: "shrink",
        render: (row) =>
            h(BadgeCell, { text: row.leveransStatus, status: leveransStatusBadge(row.leveransStatus) }),
    },
    {
        header: "Promotad",
        key: "promotionTidpunkt",
        type: "text",
        size: "shrink",
        value: (row) => formatTidpunkt(row.promotionTidpunkt),
    },
    { header: "Committad av", key: "commitedBy", type: "text", size: "shrink" },
    /* Hidden until chosen under "Kolumner" */
    {
        header: "Leverans byggd",
        key: "leveransByggTidpunkt",
        type: "text",
        size: "shrink",
        value: (row) => formatTidpunkt(row.leveransByggTidpunkt),
    },
    { header: "Promotad av", key: "promotadAv", type: "text", size: "shrink" },
    { header: "Promotionsrepository", key: "promotionRepository", type: "text", size: "shrink" },
    { header: "Commit", key: "commitId", type: "text", size: "shrink", value: (row) => row.commitId.slice(0, 10) },
    { header: "Källrepository", key: "sourceRepository", type: "text", size: "shrink" },
    { header: "Källgren", key: "sourceBranch", type: "text", size: "shrink" },
    { header: "RPM-etikett", key: "rpmpaketEtikett", type: "text", size: "shrink" },
    { header: "RPM-status", key: "rpmpaketStatus", type: "text", size: "shrink" },
    { header: "Status", key: "status", type: "text", size: "shrink" },
]);

const defaultHidden = [
    "Leverans byggd",
    "Promotad av",
    "Promotionsrepository",
    "Commit",
    "Källrepository",
    "Källgren",
    "RPM-etikett",
    "RPM-status",
    "Status",
];

/** The list loads from the rows already fetched */
const loadRows = () => Promise.resolve(data.value ?? []);
</script>

<template>
    <detail-page
        :loading
        :error
        :not-found="!data"
        :back-to
        :back-label="`Alla ${typ === 'rpm' ? 'rpm-paket' : 'sidopaket'}`"
        :not-found-text="`Det finns inget ${typNamn.toLowerCase()} som heter ”${filnamn}”.`"
    >
        <template v-if="data">
            <h1 class="package-name">{{ filnamn }}</h1>
            <p>
                {{ typNamn }}. De applikationsversioner som paketet har ingått i, nyast först.
            </p>

            <tab-list v-model="tab" label="Visa förekomster" id-prefix="paket-forekomster" :tabs />

            <div
                :id="`paket-forekomster-panel-${tab}`"
                role="tabpanel"
                :aria-labelledby="`paket-forekomster-tab-${tab}`"
            >
                <package-occurrence-grouped-table
                    v-if="tab === 'per-applikation'"
                    :rows="data"
                    :applikation-href
                />
                <paginated-list
                    v-else
                    :key="`${typ}/${filnamn}`"
                    list-id="paket-forekomster"
                    :load="loadRows"
                    :columns
                    :default-hidden
                    noun="förekomster"
                    :row-links="false"
                />
            </div>
        </template>
    </detail-page>
</template>

<style scoped>
/* Package names can be long and have no spaces */
.package-name {
    overflow-wrap: anywhere;
}
</style>
