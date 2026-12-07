<script setup lang="ts">
/**
 * A table cell (for a FTable render column) with a link, or plain text when
 * there is nothing to link to, e.g. an application that is not in the
 * application list. Looks like FKUI's own anchor cells.
 */

/* FTable passes the row to a rendered cell as an attribute; it should not end up on the cell */
defineOptions({ inheritAttrs: false });

defineProps<{
    text: string;
    /** Left out for plain text */
    href?: string;
}>();
</script>

<template>
    <td v-if="href" class="table-ng__cell table-ng__cell--anchor">
        <a class="anchor anchor--block" :href>{{ text }}</a>
    </td>
    <td v-else class="table-ng__cell">{{ text }}</td>
</template>
