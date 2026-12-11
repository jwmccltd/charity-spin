import axios from 'axios';
import { upload } from '@/routes/files';
import { createFormStore } from '@/stores/formStore';

export function useProcessData() {
    const campaignStore = createFormStore('campaign')();

    const triggerFileUpload = (files: FileList, uploadType: string, trackerKey: string) => {
        const data = new FormData();

        for (const file of files) data.append('files[]', file);

        data.append('upload_type', uploadType);
        data.append('unique_key', trackerKey);

        const campaignId = campaignStore.getFormDataItem('id');
        if (campaignId) data.append('id', campaignId);

        return axios.post(upload.url(), data);
    };

    return { triggerFileUpload };
}
