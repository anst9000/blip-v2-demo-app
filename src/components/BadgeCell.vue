<script setup lang="ts">
/** A table cell (for a FTable render column) with a FKUI badge; empty without text */
import { FBadge } from "@fkui/vue";
import type { BadgeStatus } from "../composables/formatters";

/* FTable passes the row to a rendered cell as an attribute; it should not end up on the cell */
defineOptions({ inheritAttrs: false });

defineProps<{
    text?: string;
    status?: BadgeStatus;
}>();
</script>

<template>
    <td class="table-ng__cell">
        <f-badge v-if="text" :status="status ?? 'default'">{{ text }}</f-badge>
    </td>
</template>
