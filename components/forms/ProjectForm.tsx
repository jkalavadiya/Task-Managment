'use client';
import { useEffect } from 'react';
import { Project } from '@/lib/store';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Box,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

const schema = yup.object().shape({
    name: yup.string().required('Project name is required'),
    description: yup.string(),
});

type FormData = {
    name: string;
    description: string;
};

interface ProjectFormProps {
    open: boolean;
    project?: Project | null;
    onClose: () => void;
    onSubmit: (data: FormData) => Promise<void>;
}

export default function ProjectForm({
    open,
    project,
    onClose,
    onSubmit,
}: ProjectFormProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<FormData>({
        resolver: yupResolver(schema),
        defaultValues: {
            name: '',
            description: '',
        },
    });

    useEffect(() => {
        if (project) {
            reset({
                name: project.name,
                description: project.description,
            });
        } else {
            reset({
                name: '',
                description: '',
            });
        }
    }, [project, reset]);

    const handleFormSubmit: SubmitHandler<FormData> = async (data) => {
        await onSubmit(data);
        reset();
        onClose();
    };

    const handleClose = () => {
        reset();
        onClose();
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
            <DialogTitle>
                {project ? 'Edit Project' : 'Create New Project'}
            </DialogTitle>
            <form onSubmit={handleSubmit(handleFormSubmit)}>
                <DialogContent>
                    <Box display='flex' flexDirection='column' gap={2}>
                        <TextField
                            {...register('name')}
                            label='Project Name'
                            fullWidth
                            error={!!errors.name}
                            helperText={errors.name?.message}
                        />
                        <TextField
                            {...register('description')}
                            label='Description'
                            fullWidth
                            multiline
                            rows={3}
                            error={!!errors.description}
                            helperText={errors.description?.message}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} color='inherit'>
                        Cancel
                    </Button>
                    <Button
                        type='submit'
                        variant='contained'
                        disabled={isSubmitting}>
                        {project ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
