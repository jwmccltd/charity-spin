<script setup lang="ts">
import { computed, ref } from 'vue';
import { ArtworkViewer } from '@/components/ui/image';
import { Mp3Player } from '@/components/ui/audio';
import { createFormStore } from '@/stores/formStore';
import CreateSection from './CreateSection.vue';
import UploadAudio from './sections/UploadAudio.vue';
import UploadArtwork from './sections/UploadArtwork.vue';
import TrackGenre from './sections/TrackGenre.vue';
import TrackDetails from './sections/TrackDetails.vue';
import SelectCharity from './sections/SelectCharity.vue';

const props = defineProps<{
    musicGenres: {
        id: number;
        name: string;
        parent_id: number | null;
    }[];
}>();

const campaignStore = createFormStore('campaign')();
const selectedCharityId = ref<string | null>(null);

const campaignId = computed(() => campaignStore.storedData.id);
const audioTitle = computed(() => campaignStore.storedData.original_audio_file_name || 'Campaign audio');
const releaseDetails = computed(() => campaignStore.storedData.release_details ?? '');
const webLink = (link: string) => {
    try {
        const url = new URL(link);
        return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined;
    } catch {
        return undefined;
    }
};

const trackLinks = computed(() => {
    const links: string[] = JSON.parse(campaignStore.storedData.track_links ?? '[]');

    return links.map((link) => link.trim()).filter(Boolean).map((label) => ({
        label,
        href: webLink(label),
    }));
});
const genreNames = computed(() => {
    const ids: number[] = JSON.parse(campaignStore.storedData.selected_genres ?? '[]');

    return ids.flatMap((id) => {
        const genre = props.musicGenres.find((item) => item.id === id);
        return genre ? [genre.name] : [];
    });
});

const completedSteps = computed(() => {
    const steps = [];
    if (campaignId.value && campaignStore.storedData.audio_file_path) steps.push('audio');
    if (campaignId.value && campaignStore.storedData.artwork_file_path) steps.push('artwork');
    if (genreNames.value.length === 2) steps.push('genres');
    if (trackLinks.value.length > 0) steps.push('details');
    if (selectedCharityId.value) steps.push('charity');
    return steps;
});
</script>

<template>
    <CreateSection :completed-steps="completedSteps">
        <template #audio>
            <UploadAudio />
        </template>
        <template #artwork>
            <UploadArtwork />
        </template>
        <template #genres>
            <TrackGenre :music-genres="props.musicGenres" />
        </template>
        <template #details>
            <TrackDetails />
        </template>
        <template #charity>
            <SelectCharity v-model="selectedCharityId" />
        </template>
        <template #launch>
            <section v-if="campaignId" class="space-y-6 rounded-2xl border p-5 text-slate-900 sm:p-8">
                <h2 class="text-xl font-semibold">Campaign summary</h2>

                <section class="space-y-2">
                    <h3 class="font-semibold">Artwork</h3>
                    <ArtworkViewer :campaign-id="campaignId" />
                </section>

                <section>
                    <h3 class="font-semibold">Audio</h3>
                    <Mp3Player :campaign-id="campaignId" :track-title="audioTitle" />
                </section>

                <section class="space-y-2">
                    <h3 class="font-semibold">Genres</h3>
                    <ul class="list-inside list-disc">
                        <li v-for="name in genreNames" :key="name">{{ name }}</li>
                    </ul>
                </section>

                <section class="space-y-2">
                    <h3 class="font-semibold">Track details</h3>
                    <p v-if="releaseDetails.trim()" class="wrap-anywhere whitespace-pre-wrap">{{ releaseDetails }}</p>
                    <ul class="space-y-1">
                        <li v-for="(link, index) in trackLinks" :key="index" class="wrap-anywhere">
                            <a v-if="link.href" :href="link.href" class="text-blue-800 underline">{{ link.label }}</a>
                            <span v-else>{{ link.label }}</span>
                        </li>
                    </ul>
                </section>
            </section>
        </template>
    </CreateSection>
</template>
