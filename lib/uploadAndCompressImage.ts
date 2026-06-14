/* eslint-disable @typescript-eslint/no-explicit-any */

import imageCompression from 'browser-image-compression';
import { uploadFile } from './uploadSupabase';

// Accept supabase as the second argument
export async function uploadAndCompressImage(file: File, supabase: any): Promise<string> {
    if (file.type.startsWith('image/')) {
        const compressed = await imageCompression(file, {
            maxSizeMB: 1,
            maxWidthOrHeight: 1920,
            useWebWorker: true,
        });
        // Pass the client forward
        return uploadFile(compressed, supabase);
    }

    return uploadFile(file, supabase);
}