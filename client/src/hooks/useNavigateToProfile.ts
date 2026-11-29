import { useNavigate } from 'react-router-dom';
import { useCallback } from 'react';

export const useNavigateToProfile = () => {

    const navigate = useNavigate();

    return useCallback((username: string) => {
        navigate(`/profile/${username}`);
    }, [navigate]);
};