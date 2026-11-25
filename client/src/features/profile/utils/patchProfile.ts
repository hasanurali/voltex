import type { AuthUser } from '@/features/auth';

export const patchProfile = (patch: Partial<AuthUser>) => {

    return (oldData: AuthUser | undefined): AuthUser | undefined => {

        if (!oldData) {
            return oldData;
        };

        return {
            ...oldData,
            user: patch.user ?? oldData.user,
            profile: patch.profile ?? oldData.profile
        };
    };
};