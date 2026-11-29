import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfile } from "../api/profileApi";
import { profileKeys } from "../api/profileKeys";
import { authKeys } from "@/features/auth";
import { patchProfile } from "../utils/patchProfile";

export const useUpdateProfile = (username: string) => {

    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateProfile,
        meta: { skip401ErrorToast: true },
        onSuccess: (data) => {
            queryClient.setQueryData(
                profileKeys.detail(username),
                patchProfile({ user: data.updatedUser, profile: data.updatedProfile })
            );
            queryClient.setQueryData(
                authKeys.me(),
                patchProfile({ user: data.updatedUser })
            );
        }
    });
};