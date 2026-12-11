<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import Heading from '@/components/Heading.vue';
import { index } from '@/routes/campaigns';

defineProps<{
    campaigns: { id: number; original_audio_file_name: string | null }[];
}>();

defineOptions({
    layout: {
        breadcrumbs: [{ title: 'Campaigns', href: index() }],
    },
});
</script>

<template>
    <Head title="Campaigns" />

    <section class="p-4">
        <Heading title="Campaigns" />

        <ul v-if="campaigns.length" class="divide-y rounded-xl border">
            <li v-for="campaign in campaigns" :key="campaign.id" class="p-4">
                {{ campaign.original_audio_file_name || 'Untitled campaign' }}
            </li>
        </ul>
        <p v-else class="text-muted-foreground">You have no campaigns yet.</p>
    </section>
</template>
