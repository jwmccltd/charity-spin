<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import { CirclePlus, Megaphone, Settings, UserRound } from '@lucide/vue';
import { dashboard } from '@/routes';
import { create, index } from '@/routes/campaigns';
import { edit } from '@/routes/profile';

const panels = [
    { label: 'Create New Campaign', href: create(), icon: CirclePlus },
    { label: 'View Campaigns', href: index(), icon: Megaphone },
    { label: 'Artist Profile', href: edit(), icon: UserRound },
    { label: 'Settings', href: '/settings', icon: Settings },
];

defineOptions({
    layout: {
        fitViewport: true,
        breadcrumbs: [
            {
                title: 'Dashboard',
                href: dashboard(),
            },
        ],
    },
});
</script>

<template>
    <Head title="Dashboard" />

    <div
        class="bg-campaign-green grid min-h-0 flex-1 grid-rows-4 gap-12 p-8 md:grid-cols-2 md:grid-rows-2 md:rounded-b-xl md:px-20"
    >
        <Link
            v-for="panel in panels"
            :key="panel.label"
            :href="panel.href"
            class="@container flex flex-col items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 text-center text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
            <strong
                class="w-max max-w-full min-w-1/3 text-[clamp(1.125rem,4cqw,2rem)] leading-tight"
            >
                {{ panel.label }}
            </strong>
            <component :is="panel.icon" :size="36" aria-hidden="true" />
        </Link>
    </div>
</template>
