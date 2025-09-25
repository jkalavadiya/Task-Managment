'use client';
import React, { useState } from 'react';
import { Task } from '@/lib/store';
import {
    Card,
    CardContent,
    Typography,
    IconButton,
    Menu,
    MenuItem,
    Chip,
    Box,
    Stack,
    Tooltip,
    useTheme,
} from '@mui/material';
import {
    MoreVert,
    Edit,
    Delete,
    CalendarToday,
    AccessTime,
} from '@mui/icons-material';
import { format } from 'date-fns';

interface TaskCardProps {
    task: Task;
    onEdit: (task: Task) => void;
    onDelete: (task: Task) => void;
    onStatusChange: (
        task: Task,
        status: 'todo' | 'in-progress' | 'done'
    ) => void;
}

const statusStyles = {
    todo: {
        label: 'To Do',
        bg: 'transparent',
        text: 'text.primary',
        border: '#90A4AE',
        chipVariant: 'outlined' as const,
    },
    'in-progress': {
        label: 'In Progress',
        bg: '#FFF3E0',
        text: '#BF360C',
        border: '#FFB74D',
        chipVariant: 'filled' as const,
    },
    done: {
        label: 'Done',
        bg: '#E8F5E9',
        text: '#1B5E20',
        border: '#66BB6A',
        chipVariant: 'filled' as const,
    },
} as const;

export default function TaskCard({
    task,
    onEdit,
    onDelete,
    onStatusChange,
}: TaskCardProps) {
    const theme = useTheme();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const s = statusStyles[task.status];

    const handleMenuOpen = (e: React.MouseEvent<HTMLElement>) => {
        e.stopPropagation();
        setAnchorEl(e.currentTarget);
    };
    const handleMenuClose = (e?: React.SyntheticEvent) => {
        e?.stopPropagation();
        setAnchorEl(null);
    };

    const handleEdit = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        handleMenuClose();
        onEdit(task);
    };
    const handleDelete = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        handleMenuClose();
        onDelete(task);
    };
    const changeStatus = (status: 'todo' | 'in-progress' | 'done') => {
        handleMenuClose();
        onStatusChange(task, status);
    };

    return (
        <Card
            onClick={(e) => {
                e.stopPropagation();
                onEdit(task); // click card to open edit quickly
            }}
            elevation={0}
            sx={{
                display: 'flex',
                position: 'relative',
                borderRadius: 2,
                cursor: 'pointer',
                transition: 'transform 160ms ease, box-shadow 160ms ease',
                '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: theme.shadows[6],
                },
                // left accent bar
                '&::before': {
                    content: "''",
                    position: 'absolute',
                    left: 0,
                    top: 8,
                    bottom: 8,
                    width: 6,
                    borderRadius: '4px',
                    background: s.border,
                },
            }}>
            <CardContent sx={{ flex: 1, pl: 3, pr: 1 }}>
                <Box
                    display='flex'
                    alignItems='flex-start'
                    justifyContent='space-between'
                    mb={1}>
                    <Typography
                        variant='subtitle1'
                        sx={{
                            fontWeight: 700,
                            color: 'text.primary',
                            mr: 1,
                            wordBreak: 'break-word',
                        }}
                        noWrap
                        title={task.title}>
                        {task.title}
                    </Typography>

                    <Box display='flex' alignItems='center' gap={0.5}>
                        {/* small inline actions (visible on hover) */}
                        <Box
                            sx={{
                                display: { xs: 'none', sm: 'flex' },
                                opacity: 0,
                                transition: 'opacity 140ms ease',
                                '.MuiCard-root:hover &': { opacity: 1 },
                            }}>
                            <Tooltip title='Edit'>
                                <IconButton
                                    size='small'
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onEdit(task);
                                    }}
                                    aria-label='edit'>
                                    <Edit fontSize='small' />
                                </IconButton>
                            </Tooltip>

                            <Tooltip title='Delete'>
                                <IconButton
                                    size='small'
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(task);
                                    }}
                                    aria-label='delete'>
                                    <Delete fontSize='small' />
                                </IconButton>
                            </Tooltip>
                        </Box>

                        <IconButton
                            size='small'
                            onClick={handleMenuOpen}
                            aria-label='more'
                            sx={{ ml: 0.5 }}>
                            <MoreVert fontSize='small' />
                        </IconButton>
                    </Box>
                </Box>

                <Box
                    display='flex'
                    alignItems='center'
                    justifyContent='space-between'
                    mb={1}>
                    <Chip
                        label={s.label}
                        size='small'
                        variant={s.chipVariant}
                        sx={{
                            borderRadius: '16px',
                            px: 1,
                            fontWeight: 600,
                            ...(s.chipVariant === 'filled'
                                ? {
                                      backgroundColor: s.border,
                                      color: '#fff',
                                  }
                                : {
                                      borderColor: s.border,
                                      color: 'text.primary',
                                      backgroundColor: 'transparent',
                                  }),
                        }}
                    />

                    {task.dueDate ? (
                        <Stack
                            direction='row'
                            spacing={0.5}
                            alignItems='center'>
                            <CalendarToday
                                fontSize='small'
                                sx={{ color: 'text.secondary' }}
                            />
                            <Typography
                                variant='caption'
                                color='text.secondary'>
                                {format(new Date(task.dueDate), 'MMM dd')}
                            </Typography>
                        </Stack>
                    ) : null}
                </Box>

                <Typography
                    variant='caption'
                    color='text.secondary'
                    display='block'>
                    <AccessTime
                        fontSize='inherit'
                        sx={{ verticalAlign: 'middle', mr: 0.5 }}
                    />
                    Created{' '}
                    {task.createdAt
                        ? format(new Date(task.createdAt), 'MMM dd, yyyy')
                        : '—'}
                </Typography>
            </CardContent>

            {/* Menu */}
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleMenuClose as any}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                onClick={(e) => e.stopPropagation()}
                PaperProps={{ sx: { minWidth: 160 } }}>
                <MenuItem
                    onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(e);
                    }}>
                    <Edit fontSize='small' sx={{ mr: 1 }} /> Edit
                </MenuItem>

                <MenuItem
                    onClick={(e) => {
                        e.stopPropagation();
                        changeStatus('todo');
                    }}>
                    To Do
                </MenuItem>
                <MenuItem
                    onClick={(e) => {
                        e.stopPropagation();
                        changeStatus('in-progress');
                    }}>
                    In Progress
                </MenuItem>
                <MenuItem
                    onClick={(e) => {
                        e.stopPropagation();
                        changeStatus('done');
                    }}>
                    Done
                </MenuItem>

                <MenuItem
                    onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(e);
                    }}
                    sx={{ color: 'error.main' }}>
                    <Delete fontSize='small' sx={{ mr: 1 }} /> Delete
                </MenuItem>
            </Menu>
        </Card>
    );
}
