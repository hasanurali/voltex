import { useMutation, useQueryClient } from "@tanstack/react-query"
import { updateCoverImage } from "../api/profileApi"
import { profileKeys } from "../api/profileKeys";
import { patchProfile } from "../utils/patchProfile";

export const useUpdateCoverImage = (username: string) => {

    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateCoverImage,
        meta: { skip401ErrorToast: true },
        onSuccess: (updatedProfile) => {
            queryClient.setQueryData(profileKeys.detail(username), patchProfile({ profile: updatedProfile }));
        }
    });
};