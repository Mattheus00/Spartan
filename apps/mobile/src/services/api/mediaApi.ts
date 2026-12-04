import { apiClient } from './client';
import type { PresignedUpload } from './types';

export const mediaApi = {
  presign(token: string, contentType: string, filename: string) {
    return apiClient.request<PresignedUpload>('/media/presigned-upload', {
      method: 'POST',
      token,
      body: JSON.stringify({ contentType, filename }),
    });
  },

  confirm(token: string, mediaId: string) {
    return apiClient.request<{ mediaId: string; status: string; url?: string }>(
      `/media/${mediaId}/confirm`,
      {
        method: 'POST',
        token,
      },
    );
  },
};
