import { uploadToCloudinary } from "./cloudinary";

type UploadResult = Awaited<ReturnType<typeof uploadToCloudinary>>;

interface MediaFileToUpload {
    file: File;
    mediaType: "image" | "video";
};

export const uploadMediaFiles = (files: MediaFileToUpload[], onProgress: (index: number, percent: number) => void): Promise<(UploadResult & { mediaType: "image" | "video" })[]> => {

    return Promise.all(
        files.map(async ({ file, mediaType }, index) => {

            const upload = await uploadToCloudinary(file, {
                resourceType: mediaType,
                onProgress: (percent) => onProgress(index, percent)
            });

            onProgress(index, 100);

            return { mediaType, ...upload };
        })
    );
};