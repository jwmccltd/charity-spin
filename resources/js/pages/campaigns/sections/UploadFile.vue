<script setup lang="ts">
import { Dropzone } from '@/components/ui/file';
import { useProcessData } from '@/composables/useProcessData';
import { useFileUploadProgress } from '@/composables/useFileUploadProgress';
import { computed, ref } from 'vue';
import { ProgressBar } from '@/components/ui/progress';
import { useEventStore } from '@/stores/useEventStore';
import { createFormStore } from '@/stores/formStore';
import { Mp3Player } from '@/components/ui/audio';
import { ArtworkViewer } from '@/components/ui/image';

const props = defineProps<{
    uploadType: string;
    title: string;
    allowedExtensions?: string;
    additionalInfo?: string;
    maxFileSize?: string;
}>();

const { triggerFileUpload } = useProcessData();
const { progress, status, errorMessage, startPolling, failUpload } = useFileUploadProgress();
const showProgressBar = ref(false);
const uploading = computed(() => showProgressBar.value && ['pending', 'processing'].includes(status.value));

const eventStore = useEventStore();
const campaignStore = createFormStore('campaign')();
const currentFileName = computed(() => campaignStore.storedData[`original_${props.uploadType}_file_name`]);
const campaignId = computed(() => campaignStore.storedData.id);

const handleFileUpload = async (files: FileList) => {
    if (uploading.value) return;

    const trackerKey = crypto.randomUUID().replace(/-/g, '');
    eventStore.triggerEvent('lock-campaign-progress', undefined);
    showProgressBar.value = true;
    startPolling(trackerKey);

    try {
        await triggerFileUpload(files, props.uploadType, trackerKey);
    } catch {
        failUpload(trackerKey, 'File upload failed. Please try again.');
    }
};
</script>

<template>
    <Dropzone
        :mode="uploading ? 'uploaded' : 'upload'"
        :upload-type="props.uploadType"
        :title="props.title"
        :allowed-extensions="props.allowedExtensions"
        :additional-info="props.additionalInfo"
        :max-file-size="props.maxFileSize"
        @trigger-file-upload="handleFileUpload"
    />
    <div
        v-if="currentFileName && currentFileName !== 'null' && campaignId && campaignId !== 'null'"
        class="mx-auto mt-4 w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
    >
        <div class="flex w-full items-center">
            <div v-if="props.uploadType === 'audio'" class="flex w-full items-center">
                <Mp3Player :track-title="currentFileName" :campaign-id="campaignId"/>
            </div>
            <div v-if="props.uploadType === 'artwork'" class="flex items-center">
                <ArtworkViewer :campaign-id="campaignId" />
            </div>
        </div>
    </div>
    <ProgressBar
        v-if="showProgressBar && status !== 'failed'"
        class="mx-auto mt-4 w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
        :progress="progress"
        :status="status"
    />
    <p v-if="errorMessage" role="alert" class="mt-4 text-sm text-red-700">{{ errorMessage }}</p>
</template>
