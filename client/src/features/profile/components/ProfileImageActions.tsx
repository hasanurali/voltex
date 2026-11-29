import { Check, Pencil, Trash2, X } from 'lucide-react';
import ProfileIconButton from './ProfileIconButton';
import Spinner from '@/components/common/Spinner';

interface ProfileImageActionsProps {
    label: string;
    hasSelectedFile: boolean;
    isDeleting: boolean;
    isActionsDisabled: boolean;
    onSave: () => void;
    onCancel: () => void;
    onEdit: () => void;
    onDelete: () => void;
    iconSize?: number;
};

const ProfileImageActions = ({ label, hasSelectedFile, isDeleting, isActionsDisabled, onSave, onCancel, onEdit, onDelete, iconSize = 15 }: ProfileImageActionsProps) => {

    if (hasSelectedFile) {
        return (
            <>
                <ProfileIconButton aria-label={`Save ${label}`} onClick={onSave}>
                    <Check size={iconSize} />
                </ProfileIconButton>

                <ProfileIconButton aria-label={`Cancel ${label} change`} onClick={onCancel}>
                    <X size={iconSize} />
                </ProfileIconButton>
            </>
        );
    };

    return (
        <>
            <ProfileIconButton aria-label={`Edit ${label}`} disabled={isActionsDisabled} onClick={onEdit}>
                <Pencil size={15} />
            </ProfileIconButton>

            <ProfileIconButton aria-label={`Delete ${label}`} disabled={isActionsDisabled} onClick={onDelete}>
                {isDeleting ? <Spinner size='sm' /> : <Trash2 size={15} />}
            </ProfileIconButton>
        </>
    );
};

export default ProfileImageActions;