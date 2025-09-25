'use client';
import { useEffect } from 'react';
import { Task, Project } from '@/lib/store';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

const schema = yup.object().shape({
  title: yup.string().required('Task title is required'),
  status: yup.string().oneOf(['todo', 'in-progress', 'done']).required(),
  dueDate: yup.string(),
  projectId: yup.string().required('Project is required'),
});

type FormData = {
  title: string;
  status: 'todo' | 'in-progress' | 'done';
  dueDate: string;
  projectId: string;
};

interface TaskFormProps {
  open: boolean;
  task?: Task | null;
  projects: Project[];
  selectedProjectId?: string;
  onClose: () => void;
  onSubmit: (data: FormData) => Promise<void>;
}

export default function TaskForm({
  open,
  task,
  projects,
  selectedProjectId,
  onClose,
  onSubmit,
}: TaskFormProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      title: '',
      status: 'todo',
      dueDate: '',
      projectId: selectedProjectId || '',
    },
  });

  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        status: task.status,
        dueDate: task.dueDate || '',
        projectId: task.projectId,
      });
    } else {
      reset({
        title: '',
        status: 'todo',
        dueDate: '',
        projectId: selectedProjectId || '',
      });
    }
  }, [task, selectedProjectId, reset]);

  const handleFormSubmit = async (data: FormData) => {
    await onSubmit(data);
    reset();
    onClose();
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {task ? 'Edit Task' : 'Create New Task'}
      </DialogTitle>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              {...register('title')}
              label="Task Title"
              fullWidth
              error={!!errors.title}
              helperText={errors.title?.message}
            />
            
            <Controller
              name="projectId"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.projectId}>
                  <InputLabel>Project</InputLabel>
                  <Select {...field} label="Project">
                    {projects.map((project) => (
                      <MenuItem key={project.id} value={project.id}>
                        {project.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select {...field} label="Status">
                    <MenuItem value="todo">To Do</MenuItem>
                    <MenuItem value="in-progress">In Progress</MenuItem>
                    <MenuItem value="done">Done</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
            
            <TextField
              {...register('dueDate')}
              label="Due Date"
              type="date"
              fullWidth
              InputLabelProps={{
                shrink: true,
              }}
              error={!!errors.dueDate}
              helperText={errors.dueDate?.message}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="inherit">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
          >
            {task ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}