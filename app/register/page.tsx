'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAppStore } from '@/lib/store';
import {
    Container,
    Paper,
    TextField,
    Button,
    Typography,
    Box,
    Alert,
    CircularProgress,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

const schema = yup.object().shape({
    email: yup.string().email('Invalid email').required('Email is required'),
    password: yup
        .string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
    confirmPassword: yup
        .string()
        .oneOf([yup.ref('password')], 'Passwords must match')
        .required('Confirm password is required'),
});

type FormData = {
    email: string;
    password: string;
    confirmPassword: string;
};

export default function RegisterPage() {
    const [error, setError] = useState('');
    const {
        register: registerUser,
        isLoading,
        isAuthenticated,
    } = useAppStore();
    const router = useRouter();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>({
        resolver: yupResolver(schema),
    });

    useEffect(() => {
        if (isAuthenticated) {
            router.push('/dashboard');
        }
    }, [isAuthenticated, router]);

    const onSubmit = async (data: FormData) => {
        setError('');
        const success = await registerUser(data.email, data.password);
        if (!success) {
            setError('Registration failed. Please try again.');
        }
    };

    return (
        <div className='min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8'>
            <Container maxWidth='sm'>
                <Paper elevation={6} className='p-8 rounded-xl'>
                    <Box
                        display='flex'
                        flexDirection='column'
                        alignItems='center'
                        mb={4}>
                        <Typography
                            component='h1'
                            variant='h4'
                            className='font-bold text-gray-900 mb-2'>
                            Create Account
                        </Typography>
                        <Typography variant='body1' color='text.secondary'>
                            Get started with Task Manager today
                        </Typography>
                    </Box>

                    {error && (
                        <Alert severity='error' className='mb-4'>
                            {error}
                        </Alert>
                    )}

                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className='space-y-6'>
                        <TextField
                            {...register('email')}
                            fullWidth
                            label='Email Address'
                            type='email'
                            variant='outlined'
                            error={!!errors.email}
                            helperText={errors.email?.message}
                            className='bg-white'
                        />

                        <TextField
                            {...register('password')}
                            fullWidth
                            label='Password'
                            type='password'
                            variant='outlined'
                            error={!!errors.password}
                            helperText={errors.password?.message}
                            className='bg-white'
                        />

                        <TextField
                            {...register('confirmPassword')}
                            fullWidth
                            label='Confirm Password'
                            type='password'
                            variant='outlined'
                            error={!!errors.confirmPassword}
                            helperText={errors.confirmPassword?.message}
                            className='bg-white'
                        />

                        <Button
                            type='submit'
                            fullWidth
                            variant='contained'
                            size='large'
                            disabled={isLoading}
                            className='h-12 text-lg font-semibold bg-blue-600 hover:bg-blue-700 transition-colors duration-200'>
                            {isLoading ? (
                                <CircularProgress size={24} color='inherit' />
                            ) : (
                                'Create Account'
                            )}
                        </Button>
                    </form>

                    <Box mt={4} textAlign='center'>
                        <Typography variant='body2' color='text.secondary'>
                            Already have an account?{' '}
                            <Link
                                href='/login'
                                className='font-semibold text-blue-600 hover:text-blue-700 transition-colors duration-200'>
                                Sign in
                            </Link>
                        </Typography>
                    </Box>
                </Paper>
            </Container>
        </div>
    );
}
