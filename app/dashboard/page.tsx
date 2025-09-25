'use client';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { useAppStore, Project, Task } from '@/lib/store';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/dashboard/Sidebar';
import ProjectCard from '@/components/dashboard/ProjectCard';
import TaskCard from '@/components/dashboard/TaskCard';
import ProjectForm from '@/components/forms/ProjectForm';
import TaskForm from '@/components/forms/TaskForm';
import {
    Box,
    Typography,
    Button,
    Grid,
    Fab,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    AppBar,
    Toolbar,
    Container,
    IconButton,
    useTheme,
    useMediaQuery,
    Paper,
    Stack,
    Chip,
    Tooltip,
    Divider,
} from '@mui/material';
import { Add, Assignment, Menu as MenuIcon } from '@mui/icons-material';

type DeleteState =
    | { type: 'project'; item: Project }
    | { type: 'task'; item: Task }
    | null;

const DRAWER_WIDTH = 280;

export default function DashboardPage() {
    const {
        projects,
        selectedProject,
        loadProjects,
        tasks,
        loadTasks,
        setSelectedProject,
        addProject,
        updateProject,
        deleteProject,
        addTask,
        updateTask,
        deleteTask,
    } = useAppStore();

    const theme = useTheme();
    const isMdUp = useMediaQuery(theme.breakpoints.up('md'));

    const [drawerOpen, setDrawerOpen] = useState<boolean>(true);
    const [projectFormOpen, setProjectFormOpen] = useState(false);
    const [taskFormOpen, setTaskFormOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [deleteState, setDeleteState] = useState<DeleteState>(null);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

    useEffect(() => setDrawerOpen(isMdUp), [isMdUp]);
    useEffect(() => {
        loadProjects();
    }, [loadProjects]);
    useEffect(() => {
        selectedProject ? loadTasks(selectedProject.id) : loadTasks();
    }, [selectedProject, loadTasks]);

    const onDrawerToggle = useCallback(() => setDrawerOpen((s) => !s), []);
    const openAddProject = useCallback(() => {
        setEditingProject(null);
        setProjectFormOpen(true);
    }, []);
    const openEditProject = useCallback((project: Project) => {
        setEditingProject(project);
        setProjectFormOpen(true);
    }, []);
    const confirmDeleteProject = useCallback((project: Project) => {
        setDeleteState({ type: 'project', item: project });
        setDeleteConfirmOpen(true);
    }, []);
    const openAddTask = useCallback(() => {
        setEditingTask(null);
        setTaskFormOpen(true);
    }, []);
    const openEditTask = useCallback((task: Task) => {
        setEditingTask(task);
        setTaskFormOpen(true);
    }, []);
    const confirmDeleteTask = useCallback((task: Task) => {
        setDeleteState({ type: 'task', item: task });
        setDeleteConfirmOpen(true);
    }, []);

    const handleProjectSubmit = useCallback(
        async (data: { name: string; description: string }) => {
            if (editingProject) await updateProject(editingProject.id, data);
            else await addProject(data as Project);
            setProjectFormOpen(false);
        },
        [editingProject, updateProject, addProject]
    );

    const handleTaskSubmit = useCallback(
        async (data: {
            title: string;
            status: 'todo' | 'in-progress' | 'done';
            dueDate: string;
            projectId: string;
        }) => {
            if (editingTask) await updateTask(editingTask.id, data);
            else await addTask(data);
            setTaskFormOpen(false);
        },
        [editingTask, updateTask, addTask]
    );

    const handleTaskStatusChange = useCallback(
        async (task: Task, status: 'todo' | 'in-progress' | 'done') => {
            await updateTask(task.id, { status });
        },
        [updateTask]
    );

    const handleConfirmDelete = useCallback(async () => {
        if (!deleteState) return;
        if (deleteState.type === 'project') {
            await deleteProject(deleteState.item.id);
            if (selectedProject?.id === deleteState.item.id)
                setSelectedProject(null);
        } else {
            await deleteTask(deleteState.item.id);
        }
        setDeleteConfirmOpen(false);
        setDeleteState(null);
    }, [
        deleteState,
        deleteProject,
        deleteTask,
        selectedProject,
        setSelectedProject,
    ]);

    const handleCancelDelete = useCallback(() => {
        setDeleteConfirmOpen(false);
        setDeleteState(null);
    }, []);

    const getTaskCount = useCallback(
        (projectId: string) =>
            tasks.filter((t) => t.projectId === projectId).length,
        [tasks]
    );

    const filteredTasks = useMemo(
        () =>
            selectedProject
                ? tasks.filter((t) => t.projectId === selectedProject.id)
                : tasks,
        [tasks, selectedProject]
    );
    const todoTasks = useMemo(
        () => filteredTasks.filter((t) => t.status === 'todo'),
        [filteredTasks]
    );
    const inProgressTasks = useMemo(
        () => filteredTasks.filter((t) => t.status === 'in-progress'),
        [filteredTasks]
    );
    const doneTasks = useMemo(
        () => filteredTasks.filter((t) => t.status === 'done'),
        [filteredTasks]
    );

    const contentMarginLeft = isMdUp && drawerOpen ? DRAWER_WIDTH : 0;

    return (
        <ProtectedRoute>
            <Box
                display='flex'
                minHeight='100vh'
                sx={{
                    // subtle background grid
                    background: `radial-gradient(${theme.palette.grey[100]} 1px, transparent 1px)`,
                    backgroundSize: '18px 18px',
                }}>
                <Sidebar
                    onAddProject={openAddProject}
                    onSelectProject={(p) => {
                        setSelectedProject(p);
                        if (!isMdUp) setDrawerOpen(false);
                    }}
                    drawerOpen={drawerOpen}
                    onDrawerToggle={onDrawerToggle}
                    drawerWidth={DRAWER_WIDTH}
                />

                <Box
                    component='main'
                    flexGrow={1}
                    sx={{
                        transition: 'margin 200ms ease',
                        minWidth: 0,
                        //ml: { md: `${contentMarginLeft}px` },
                    }}>
                    {/* Frosted gradient AppBar */}
                    <AppBar
                        position='sticky'
                        elevation={0}
                        sx={{
                            background:
                                'linear-gradient(90deg, #1565C0 0%, #1976D2 40%, #42A5F5 100%)',
                            borderBottom: '1px solid rgba(255,255,255,0.12)',
                            backdropFilter: 'saturate(160%) blur(6px)',
                        }}>
                        <Toolbar>
                            {(!isMdUp || (isMdUp && !drawerOpen)) && (
                                <IconButton
                                    onClick={onDrawerToggle}
                                    sx={{ mr: 1 }}
                                    aria-label='open menu'
                                    edge='start'>
                                    <MenuIcon htmlColor='#fff' />
                                </IconButton>
                            )}
                            <Typography variant='h6' sx={{ fontWeight: 700 }}>
                                {selectedProject
                                    ? selectedProject.name
                                    : 'Dashboard'}
                            </Typography>
                            <Box sx={{ flexGrow: 1 }} />
                            {selectedProject && (
                                <Tooltip title='Add a new task'>
                                    <Button
                                        variant='contained'
                                        startIcon={<Add />}
                                        onClick={openAddTask}
                                        sx={{
                                            backgroundColor: 'white',
                                            color: '#1976D2',
                                            '&:hover': {
                                                backgroundColor: '#E3F2FD',
                                            },
                                            boxShadow: 'none',
                                            border: '1px solid rgba(25,118,210,0.3)',
                                            textTransform: 'none',
                                            fontWeight: 600,
                                        }}>
                                        Add Task
                                    </Button>
                                </Tooltip>
                            )}
                        </Toolbar>
                    </AppBar>

                    <Container maxWidth='xl' sx={{ py: 5 }}>
                        {!selectedProject ? (
                            <>
                                <Box mb={3}>
                                    <Typography
                                        variant='h4'
                                        sx={{
                                            fontWeight: 800,
                                            letterSpacing: '-0.02em',
                                        }}>
                                        Your Projects
                                    </Typography>
                                    <Typography
                                        variant='body1'
                                        color='text.secondary'>
                                        Manage your projects and tasks
                                        efficiently
                                    </Typography>
                                </Box>

                                <Grid container spacing={3}>
                                    {projects.map((project) => (
                                        <Grid
                                            item
                                            xs={12}
                                            sm={6}
                                            lg={4}
                                            key={project.id}>
                                            <ProjectCard
                                                project={project}
                                                taskCount={getTaskCount(
                                                    project.id
                                                )}
                                                onEdit={openEditProject}
                                                onDelete={confirmDeleteProject}
                                                onSelect={(p) => {
                                                    setSelectedProject(p);
                                                    if (!isMdUp)
                                                        setDrawerOpen(false);
                                                }}
                                            />
                                        </Grid>
                                    ))}
                                </Grid>

                                {projects.length === 0 && (
                                    <EmptyState
                                        title='No projects yet'
                                        subtitle='Create your first project to get started'
                                        ctaLabel='Create Project'
                                        onCta={openAddProject}
                                    />
                                )}
                            </>
                        ) : (
                            <>
                                {filteredTasks.length !== 0 && (
                                    <Box mb={2}>
                                        <Typography
                                            variant='body1'
                                            color='text.secondary'>
                                            {selectedProject.description ||
                                                'No description'}
                                        </Typography>
                                    </Box>
                                )}

                                {filteredTasks.length !== 0 ? (
                                    <Grid container spacing={3}>
                                        <Grid item xs={12} md={4}>
                                            <Board
                                                title='To Do'
                                                count={todoTasks.length}
                                                tint='#E3F2FD'
                                                headerColor='#1565C0'>
                                                {todoTasks.length > 0 ? (
                                                    todoTasks.map((task) => (
                                                        <TaskCard
                                                            key={task.id}
                                                            task={task}
                                                            onEdit={
                                                                openEditTask
                                                            }
                                                            onDelete={
                                                                confirmDeleteTask
                                                            }
                                                            onStatusChange={
                                                                handleTaskStatusChange
                                                            }
                                                        />
                                                    ))
                                                ) : (
                                                    <Box
                                                        textAlign='center'
                                                        py={4}
                                                        sx={{
                                                            color: 'text.secondary',
                                                            fontStyle: 'italic',
                                                            borderColor:
                                                                'divider',
                                                            borderRadius: 2,
                                                        }}>
                                                        No tasks
                                                    </Box>
                                                )}
                                            </Board>
                                        </Grid>

                                        <Grid item xs={12} md={4}>
                                            <Board
                                                title='In Progress'
                                                count={inProgressTasks.length}
                                                tint='#FFF3E0'
                                                headerColor='#EF6C00'>
                                                {inProgressTasks.length > 0 ? (
                                                    inProgressTasks.map(
                                                        (task) => (
                                                            <TaskCard
                                                                key={task.id}
                                                                task={task}
                                                                onEdit={
                                                                    openEditTask
                                                                }
                                                                onDelete={
                                                                    confirmDeleteTask
                                                                }
                                                                onStatusChange={
                                                                    handleTaskStatusChange
                                                                }
                                                            />
                                                        )
                                                    )
                                                ) : (
                                                    <Box
                                                        textAlign='center'
                                                        py={4}
                                                        sx={{
                                                            color: 'text.secondary',
                                                            fontStyle: 'italic',
                                                            borderColor:
                                                                'divider',
                                                            borderRadius: 2,
                                                        }}>
                                                        No tasks
                                                    </Box>
                                                )}
                                            </Board>
                                        </Grid>

                                        <Grid item xs={12} md={4}>
                                            <Board
                                                title='Done'
                                                count={doneTasks.length}
                                                tint='#E8F5E9'
                                                headerColor='#2E7D32'>
                                                {doneTasks.length > 0 ? (
                                                    doneTasks.map((task) => (
                                                        <TaskCard
                                                            key={task.id}
                                                            task={task}
                                                            onEdit={
                                                                openEditTask
                                                            }
                                                            onDelete={
                                                                confirmDeleteTask
                                                            }
                                                            onStatusChange={
                                                                handleTaskStatusChange
                                                            }
                                                        />
                                                    ))
                                                ) : (
                                                    <Box
                                                        textAlign='center'
                                                        py={4}
                                                        sx={{
                                                            color: 'text.secondary',
                                                            fontStyle: 'italic',
                                                            borderColor:
                                                                'divider',
                                                            borderRadius: 2,
                                                        }}>
                                                        No tasks
                                                    </Box>
                                                )}
                                            </Board>
                                        </Grid>
                                    </Grid>
                                ) : (
                                    <EmptyState
                                        title='No tasks yet'
                                        subtitle='Add your first task to this project'
                                        ctaLabel='Add Task'
                                        onCta={openAddTask}
                                    />
                                )}
                            </>
                        )}
                    </Container>

                    <Fab
                        color='primary'
                        aria-label='add'
                        onClick={selectedProject ? openAddTask : openAddProject}
                        sx={{
                            position: 'fixed',
                            right: { xs: 16, sm: 24 },
                            bottom: { xs: 16, sm: 24 },
                            backgroundColor: '#1976D2',
                            '&:hover': { backgroundColor: '#115293' },
                        }}>
                        <Add />
                    </Fab>
                </Box>

                {/* Forms */}
                <ProjectForm
                    open={projectFormOpen}
                    project={editingProject}
                    onClose={() => setProjectFormOpen(false)}
                    onSubmit={handleProjectSubmit}
                />
                <TaskForm
                    open={taskFormOpen}
                    task={editingTask}
                    projects={projects}
                    selectedProjectId={selectedProject?.id}
                    onClose={() => setTaskFormOpen(false)}
                    onSubmit={handleTaskSubmit}
                />

                {/* Delete Confirmation */}
                <Dialog open={deleteConfirmOpen} onClose={handleCancelDelete}>
                    <DialogTitle>Confirm Delete</DialogTitle>
                    <DialogContent>
                        <Typography>
                            Are you sure you want to delete{' '}
                            {deleteState?.type === 'project'
                                ? `project "${deleteState.item.name}"`
                                : deleteState?.type === 'task'
                                ? `task "${deleteState.item.title}"`
                                : 'this item'}
                            ?
                            {deleteState?.type === 'project' &&
                                ' This will also delete all associated tasks.'}
                        </Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCancelDelete}>Cancel</Button>
                        <Button
                            onClick={handleConfirmDelete}
                            color='error'
                            variant='contained'>
                            Delete
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </ProtectedRoute>
    );
}

const Board = ({
    title,
    count,
    tint,
    headerColor,
    children,
}: {
    title: string;
    count: number;
    tint: string;
    headerColor: string;
    children: React.ReactNode;
}) => {
    return (
        <Paper
            elevation={0}
            sx={{
                borderRadius: 3,
                p: 2,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                minHeight: 280,
            }}>
            <Stack
                direction='row'
                alignItems='center'
                justifyContent='space-between'
                sx={{ position: 'sticky', top: 0, zIndex: 1, mb: 1 }}>
                <Stack direction='row' alignItems='center' spacing={1}>
                    <Box
                        sx={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            bgcolor: headerColor,
                        }}
                    />
                    <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                        {title}
                    </Typography>
                </Stack>
                <Chip
                    label={count}
                    size='small'
                    sx={{
                        bgcolor: tint,
                        border: '1px solid',
                        borderColor: 'divider',
                        fontWeight: 600,
                    }}
                />
            </Stack>
            <Divider sx={{ mb: 2 }} />
            <Stack spacing={1}>{children}</Stack>
        </Paper>
    );
};
const EmptyState = ({
    title,
    subtitle,
    ctaLabel,
    onCta,
}: {
    title: string;
    subtitle: string;
    ctaLabel: string;
    onCta: () => void;
}) => {
    return (
        <Box textAlign='center' py={8}>
            <Assignment sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant='h6' color='text.secondary' gutterBottom>
                {title}
            </Typography>
            <Typography variant='body2' color='text.secondary' mb={3}>
                {subtitle}
            </Typography>
            <Button variant='contained' onClick={onCta}>
                {ctaLabel}
            </Button>
        </Box>
    );
};
