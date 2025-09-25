'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import {
    Container,
    Typography,
    Button,
    Box,
    Card,
    CardContent,
    Grid,
    CircularProgress,
} from '@mui/material';
import { Assignment, Security, Speed, Devices } from '@mui/icons-material';
import Link from 'next/link';

export default function HomePage() {
    const { isAuthenticated, isLoading } = useAppStore();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            router.push('/dashboard');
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

    if (isAuthenticated) {
        return null; // Redirecting
    }

    const features = [
        {
            icon: <Assignment sx={{ fontSize: 48 }} />,
            title: 'Project Management',
            description:
                'Organize your work into projects and track progress with ease.',
        },
        {
            icon: <Security sx={{ fontSize: 48 }} />,
            title: 'Secure & Private',
            description:
                'Your data is protected with Firebase authentication and security.',
        },
        {
            icon: <Speed sx={{ fontSize: 48 }} />,
            title: 'Fast & Responsive',
            description:
                'Built with Next.js for optimal performance and user experience.',
        },
        {
            icon: <Devices sx={{ fontSize: 48 }} />,
            title: 'Cross-Platform',
            description:
                'Access your tasks from any device with responsive design.',
        },
    ];

    return (
        <div className='min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50'>
            {/* Navigation */}
            <nav className='bg-white shadow-sm border-b'>
                <Container maxWidth='xl'>
                    <Box
                        display='flex'
                        justifyContent='space-between'
                        alignItems='center'
                        py={2}>
                        <Typography
                            variant='h5'
                            className='font-bold text-gray-900'>
                            Task Manager
                        </Typography>
                        <Box display='flex' gap={2}>
                            <Button
                                component={Link}
                                href='/login'
                                color='inherit'>
                                Sign In
                            </Button>
                            <Button
                                component={Link}
                                href='/register'
                                variant='contained'
                                className='bg-blue-600'>
                                Get Started
                            </Button>
                        </Box>
                    </Box>
                </Container>
            </nav>

            {/* Hero Section */}
            <Container maxWidth='xl'>
                <Box textAlign='center' py={12}>
                    <Typography
                        variant='h2'
                        className='font-bold text-gray-900 mb-4'
                        sx={{ fontSize: { xs: '2.5rem', md: '3.5rem' } }}>
                        Manage Your Tasks
                        <br />
                        <span className='text-blue-600'>Like a Pro</span>
                    </Typography>
                    <Typography
                        textAlign={'center'}
                        margin={'0 auto'}
                        variant='h6'
                        color='text.secondary'
                        className='mb-8 max-w-4xl'>
                        A powerful, secure, and intuitive task management
                        dashboard built with Next.js, Firebase, and Material-UI.
                        Organize projects, track progress, and boost your
                        productivity.
                    </Typography>
                </Box>

                {/* Features Section */}
                <Box py={8}>
                    <Typography
                        variant='h3'
                        textAlign='center'
                        className='font-bold text-gray-900 mb-2'>
                        Why Choose Our Task Manager?
                    </Typography>
                    <Typography
                        variant='h6'
                        textAlign='center'
                        color='text.secondary'
                        className='mb-8'>
                        Everything you need to stay organized and productive
                    </Typography>

                    <Grid container spacing={4} margin={'10px'}>
                        {features.map((feature, index) => (
                            <Grid item xs={12} sm={6} lg={3} key={index}>
                                <Card className='h-full hover:shadow-lg transition-shadow duration-300'>
                                    <CardContent className='text-center p-6'>
                                        <Box color='primary.main' mb={2}>
                                            {feature.icon}
                                        </Box>
                                        <Typography
                                            variant='h6'
                                            className='font-semibold mb-2'>
                                            {feature.title}
                                        </Typography>
                                        <Typography
                                            variant='body2'
                                            color='text.secondary'>
                                            {feature.description}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Box>

                {/* CTA Section */}
                <Box textAlign='center' py={12}>
                    <Card className='bg-gradient-to-r from-[#1976D2] to-[#42A5F5] text-white'>
                        <CardContent className='p-12 text-center'>
                            <Typography
                                variant='h4'
                                className='font-bold mb-4'
                                color='white'>
                                Ready to Get Started?
                            </Typography>
                            <Typography
                                variant='h6'
                                color='white'
                                className='mb-6 opacity-90'>
                                Join thousands of professionals who trust our
                                task management solution.
                            </Typography>
                            <div className='mt-8'>
                                <Button
                                    component={Link}
                                    href='/register'
                                    variant='contained'
                                    size='large'
                                    className='bg-[#1976D2] hover:bg-[#1565C0] text-white px-8 py-3 text-lg font-semibold mt-6'>
                                    Create Your Account
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </Box>
            </Container>

            {/* Footer */}
            <footer className='bg-gray-900 text-white'>
                <Container maxWidth='xl'>
                    <Box py={6} textAlign='center'>
                        <Typography variant='h6' className='font-bold mb-2'>
                            Task Manager
                        </Typography>
                        <Typography variant='body2' color='grey.400'>
                            Built with Next.js, Firebase, and Material-UI
                        </Typography>
                    </Box>
                </Container>
            </footer>
        </div>
    );
}
