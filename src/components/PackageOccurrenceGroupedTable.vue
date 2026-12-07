<script setup lang="ts">
/**
 * A package's occurrences grouped by application, in an expandable table:
 * one row per application, with its occurrences as nested rows. Shown in the
 * "Per applikation" tab of the package page. The search is the same one as
 * in the "Alla förekomster" tab (?sok=...).
 */
import { computed, h, nextTick, useTemplateRef, watch } from "vue";
import { FSearchTextField, FTable, defineTableColumns } from "@fkui/vue";
import BadgeCell from "./BadgeCell.vue";
import LinkOrTextCell from "./LinkOrTextCell.vue";
import { formatTidpunkt, leveransStatusBadge } from "../composables/formatters";
import { useListQuery } from "../composables/useListQuery";
import type { PaketForekomstRad } from "../types/paket";
import { matchesAllWords, rowSearchText, searchWords } from "../utils/rowSearch";

const props = defineProps<{
    rows: PaketForekomstRad[];
    /** The address of the application's page, or undefined when there is none */
    applikationHref: (applikationId: number) => string | undefined;
}>();

/** An application (with its occurrences as nested rows) or one occurrence */
interface GruppRad {
    /** Unique key: "app-<id>", or the occurrence's id */
    key: string;
    /** Set on application rows */
    grupp?: {
        applikation: string;
        applikationId: number;
        delsystem: string;
        /** Number of different application versions, and how many of them match the search */
        versioner: number;
        matchandeVersioner: number;
        /** The newest occurrence */
        senaste: PaketForekomstRad;
    };
    /** Set on occurrence rows */
    forekomst?: PaketForekomstRad;
    /** The occurrences (only the matching ones during a search) */
    rader?: GruppRad[];
}

const { search, searchText } = useListQuery("", {});
const words = computed(() => searchWords(search.value));
const isSearching = computed(() => words.value.length > 0);

const antalVersioner = (rader: PaketForekomstRad[]) => new Set(rader.map((rad) => rad.applikationsVersion)).size;

/** Groups the rows by application, in order of the newest occurrence; rows are newest first */
const grupper = computed<GruppRad[]>(() => {
    const perApplikation = new Map<number, PaketForekomstRad[]>();
    for (const rad of [...props.rows].sort((a, b) => b.promotionTidpunkt.localeCompare(a.promotionTidpunkt))) {
        const lista = perApplikation.get(rad.applikationId) ?? [];
        lista.push(rad);
        perApplikation.set(rad.applikationId, lista);
    }
    const result: GruppRad[] = [];
    for (const [applikationId, alla] of perApplikation) {
        const matchande = alla.filter((rad) => matchesAllWords(rowSearchText(rad), words.value));
        if (matchande.length === 0) {
            continue;
        }
        result.push({
            key: `app-${applikationId}`,
            grupp: {
                applikation: alla[0].applikation,
                applikationId,
                delsystem: alla[0].delsystem,
                versioner: antalVersioner(alla),
                matchandeVersioner: antalVersioner(matchande),
                senaste: alla[0],
            },
            rader: matchande.map((forekomst) => ({ key: String(forekomst.id), forekomst })),
        });
    }
    return result;
});

const antalMatchande = computed(() => grupper.value.reduce((sum, grupp) => sum + (grupp.rader?.length ?? 0), 0));

/*
 * During a search the matching applications are opened, so the hits are seen
 * at once. FTable has no prop for expanded rows, so this presses the expand
 * buttons of the closed rows, then gives focus back to the search field.
 */
const tableWrapper = useTemplateRef<HTMLElement>("tableWrapper");
watch(
    grupper,
    async () => {
        if (!isSearching.value) {
            return;
        }
        await nextTick();
        const focused = document.activeElement;
        tableWrapper.value
            ?.querySelectorAll<HTMLButtonElement>('tr[aria-level="1"] button[aria-expanded="false"]')
            .forEach((button) => button.click());
        if (focused instanceof HTMLElement) {
            focused.focus();
        }
    },
    /* immediate: also when the tab opens with a search already in the URL */
    { flush: "post", immediate: true },
);

/* Application rows show the summary, occurrence rows the details; both share the columns */
const columns = defineTableColumns<GruppRad>([
    {
        header: "Applikation",
        render: (row) =>
            h(LinkOrTextCell, {
                text: row.grupp?.applikation ?? "",
                href: row.grupp ? props.applikationHref(row.grupp.applikationId) : undefined,
            }),
    },
    { header: "Delsystem", type: "text", size: "shrink", value: (row) => row.grupp?.delsystem ?? "" },
    {
        header: "Versioner",
        type: "text",
        size: "shrink",
        /* "2 av 4" during a search, when not all versions match */
        value: (row) => {
            if (!row.grupp) {
                return "";
            }
            const { versioner, matchandeVersioner } = row.grupp;
            return matchandeVersioner === versioner ? String(versioner) : `${matchandeVersioner} av ${versioner}`;
        },
    },
    {
        header: "Version",
        type: "text",
        size: "shrink",
        value: (row) => row.forekomst?.applikationsVersion ?? row.grupp?.senaste.applikationsVersion ?? "",
    },
    { header: "RPM-version", type: "text", size: "shrink", value: (row) => row.forekomst?.rpmpaketVersion ?? "" },
    { header: "Release", type: "text", size: "shrink", value: (row) => row.forekomst?.releaseId ?? "" },
    {
        header: "Leveransstatus",
        size: "shrink",
        render: (row) =>
            h(BadgeCell, {
                text: row.forekomst?.leveransStatus,
                status: row.forekomst ? leveransStatusBadge(row.forekomst.leveransStatus) : undefined,
            }),
    },
    {
        header: "Promotad",
        type: "text",
        size: "shrink",
        value: (row) => formatTidpunkt((row.forekomst ?? row.grupp?.senaste)?.promotionTidpunkt ?? ""),
    },
    { header: "Committad av", type: "text", size: "shrink", value: (row) => row.forekomst?.commitedBy ?? "" },
]);
</script>

<template>
    <div class="search">
        <f-search-text-field v-model="searchText">
            <template #default>Sök bland förekomster</template>
        </f-search-text-field>
    </div>

    <p>Expandera en applikation för att se varje version som paketet har ingått i. Versionen och tiden på
        applikationens rad är den senaste.</p>

    <div ref="tableWrapper">
        <f-table :rows="grupper" :columns key-attribute="key" expandable-attribute="rader" striped>
            <template #caption>
                <span aria-live="polite">
                    <template v-if="isSearching">
                        {{ antalMatchande }} av {{ rows.length }} förekomster i {{ grupper.length }}
                        applikationer matchar ”{{ search }}”
                    </template>
                    <template v-else>
                        {{ grupper.length }} applikationer med sammanlagt {{ rows.length }} förekomster
                    </template>
                </span>
            </template>
            <template #empty>
                {{ isSearching ? `Inga förekomster matchar ”${search}”.` : "Paketet har inte ingått i någon applikation." }}
            </template>
        </f-table>
    </div>
</template>

<style scoped>
.search {
    max-width: 28rem;
}
</style>
