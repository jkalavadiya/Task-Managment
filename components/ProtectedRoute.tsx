'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import { CircularProgress, Box } from '@mui/material';

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { isAuthenticated, isLoading, user } = useAppStore();
    console.log('🚀 ~ ProtectedRoute ~ isLoading:', isLoading);
    console.log('🚀 ~ ProtectedRoute ~ user:', user);
    console.log('🚀 ~ ProtectedRoute ~ isAuthenticated:', isAuthenticated);
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, isLoading, router]);

    if (isLoading) {
        return (
            <Box
                display='flex'
                justifyContent='center'
                alignItems='center'
                minHeight='100vh'>
                <CircularProgress />
            </Box>
        );
    }

    if (!isAuthenticated || !user) {
        return null;
    }

    return <>{children}</>;
}
