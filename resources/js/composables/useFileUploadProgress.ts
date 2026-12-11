import axios from 'axios';
import { onUnmounted, ref } from 'vue';
import { createFormStore } from '@/stores/formStore';
import { useEventStore } from '@/stores/useEventStore';

export type ProgressStatus = 'pending' | 'processing' | 'completed' | 'failed';

interface ProgressResponse {
    status: ProgressStatus;
    progress: number;
    error?: string;
}

export function useFileUploadProgress() {
    const progress = ref(0);
    const status = ref<ProgressStatus>('pending');
    const errorMessage = ref('');
    const campaignStore = createFormStore('campaign')();
    const eventStore = useEventStore();

    let timeout: ReturnType<typeof setTimeout> | undefined;
    let activeTracker: string | undefined;

    const finishPolling = () => {
        clearTimeout(timeout);
        activeTracker = undefined;
        eventStore.triggerEvent('release-campaign-progress', undefined);
    };

    const failUpload = (trackerKey: string, message: string) => {
        if (activeTracker !== trackerKey) return;

        status.value = 'failed';
        errorMessage.value = message;
        finishPolling();
    };

    const startPolling = (trackerKey: string) => {
        activeTracker = trackerKey;
        progress.value = 0;
        status.value = 'processing';
        errorMessage.value = '';

        const poll = async () => {
            try {
                const { data } = await axios.get<ProgressResponse>(`/api/file-progress/${trackerKey}`);
                if (activeTracker !== trackerKey) return;

                progress.value = data.progress;

                if (data.status === 'failed') {
                    failUpload(trackerKey, data.error || 'File processing failed.');
                    return;
                }

                if (data.status === 'completed') {
                    const { data: campaign } = await axios.get(`/api/campaign/tracker/${trackerKey}`);
                    if (activeTracker !== trackerKey) return;

                    campaignStore.storeFormDataItem('id', String(campaign.id));
                    for (const key of [
                        'audio_file_path',
                        'original_audio_file_name',
                        'artwork_file_path',
                        'original_artwork_file_name',
                    ]) {
                        campaignStore.storeFormDataItem(key, campaign[key] ?? '');
                    }

                    status.value = 'completed';
                    finishPolling();
                    return;
                }

                status.value = data.status;
                timeout = setTimeout(poll, 1500);
            } catch {
                failUpload(trackerKey, 'Failed to fetch progress updates.');
            }
        };

        timeout = setTimeout(poll, 1500);
    };

    onUnmounted(() => {
        if (activeTracker) finishPolling();
    });

    return { progress, status, errorMessage, startPolling, failUpload };
}
