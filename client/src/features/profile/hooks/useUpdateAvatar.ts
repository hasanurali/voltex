import { useMutation, useQueryClient } from "@tanstack/react-query"
import { updateAvatar } from "../api/profileApi"
import { profileKeys } from "../api/profileKeys";
import { authKeys } from "@/features/auth";
import { useAuthStore } from "@/store";
import { patchProfile } from "../utils/patchProfile";

export const useUpdateAvatar = (username: string) => {

    const queryClient = useQueryClient();
    const auth = useAuthStore((state) => state.auth);
    const setAuth = useAuthStore((state) => state.setAuth);

    return useMutation({
        mutationFn: updateAvatar,
        meta: { skip401ErrorToast: true },
        onSuccess: (updatedProfile) => {

            const patch = patchProfile({ profile: updatedProfile });

            queryClient.setQueryData(profileKeys.detail(username), patch);
            queryClient.setQueryData(authKeys.me(), patch);

            if (auth) {
                setAuth({ ...auth, profile: updatedProfile });
            };
        },
    });
};