<script setup lang="ts">
import AppLayout from '@/layouts/app/AppSidebarLayout.vue';
import type { BreadcrumbItem } from '@/types';

const { breadcrumbs = [], fitViewport = false } = defineProps<{
    breadcrumbs?: BreadcrumbItem[];
    fitViewport?: boolean;
}>();
</script>

<template>
    <AppLayout :breadcrumbs="breadcrumbs" :fit-viewport="fitViewport">
        <slot />
    </AppLayout>
</template>
