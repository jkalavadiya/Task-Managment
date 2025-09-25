'use client';
import { useMemo } from 'react';
import { useAppStore, Project } from '@/lib/store';
import {
    Drawer,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    ListItemButton,
    Typography,
    Box,
    Button,
    Divider,
    Avatar,
    IconButton,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    FolderOpen as FolderOpenIcon,
    Add as AddIcon,
    Menu as MenuIcon,
    Logout as LogoutIcon,
} from '@mui/icons-material';

interface SidebarProps {
    onAddProject: () => void;
    onSelectProject: (project: Project | null) => void;
    drawerOpen: boolean;
    onDrawerToggle: () => void;
    drawerWidth?: number;
}

export default function Sidebar({
    onAddProject,
    onSelectProject,
    drawerOpen,
    onDrawerToggle,
    drawerWidth = 280,
}: SidebarProps) {
    const theme = useTheme();
    const isMdUp = useMediaQuery(theme.breakpoints.up('md'));
    const { projects, selectedProject, user, logout } = useAppStore();

    const avatarLetter = useMemo(() => {
        if (!user?.email) return 'U';
        return user.email.charAt(0).toUpperCase();
    }, [user]);

    const handleLogout = async () => {
        await logout();
        // close mobile drawer if any
        if (!isMdUp) onDrawerToggle();
    };

    const onSelect = (p: Project | null) => {
        onSelectProject(p);
        if (!isMdUp) onDrawerToggle(); // close overlay after selection
    };

    const drawerContent = (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                bgcolor: 'background.paper',
            }}
            role='navigation'
            aria-label='sidebar navigation'>
            <Box px={2} py={2} display='flex' alignItems='center' gap={2}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>{avatarLetter}</Avatar>
                <Box>
                    <Typography variant='h6' sx={{ fontWeight: 700 }}>
                        Task Manager
                    </Typography>
                    <Typography
                        variant='caption'
                        color='text.secondary'
                        noWrap
                        sx={{ maxWidth: 160, display: 'block' }}>
                        {user?.email ?? ''}
                    </Typography>
                </Box>
            </Box>

            <Divider />

            <List sx={{ overflow: 'auto', flex: 1, px: 1 }}>
                <ListItem disablePadding>
                    <ListItemButton
                        selected={selectedProject === null}
                        onClick={() => onSelect(null)}>
                        <ListItemIcon>
                            <DashboardIcon />
                        </ListItemIcon>
                        <ListItemText primary='Dashboard' />
                    </ListItemButton>
                </ListItem>

                <Divider sx={{ my: 1 }} />

                <Box
                    px={2}
                    py={1}
                    display='flex'
                    alignItems='center'
                    justifyContent='space-between'>
                    <Typography
                        variant='subtitle2'
                        color='text.secondary'
                        sx={{ fontWeight: 600 }}>
                        New Projects
                    </Typography>
                    <IconButton
                        aria-label='create new project'
                        size='small'
                        onClick={() => {
                            onAddProject();
                            if (!isMdUp) onDrawerToggle();
                        }}
                        sx={{ border: '1px solid', borderColor: 'divider' }}>
                        <AddIcon fontSize='small' />
                    </IconButton>
                </Box>

                <ListItem disablePadding>
                    {/*<ListItemButton
                        onClick={() => {
                            onAddProject();
                            if (!isMdUp) onDrawerToggle();
                        }}>
                        <ListItemIcon>
                            <AddIcon />
                        </ListItemIcon>
                        <ListItemText primary='New Project' />
                    </ListItemButton>*/}
                </ListItem>

                {projects.map((project) => (
                    <ListItem key={project.id} disablePadding>
                        <ListItemButton
                            selected={selectedProject?.id === project.id}
                            onClick={() => onSelect(project)}
                            sx={{ pl: 2.5 }}>
                            <ListItemIcon>
                                <FolderOpenIcon />
                            </ListItemIcon>
                            <ListItemText
                                primary={
                                    <Typography
                                        variant='body2'
                                        noWrap
                                        sx={{
                                            fontWeight:
                                                selectedProject?.id ===
                                                project.id
                                                    ? 700
                                                    : 500,
                                        }}>
                                        {project.name}
                                    </Typography>
                                }
                                secondary={
                                    <Typography
                                        variant='caption'
                                        color='text.secondary'
                                        noWrap
                                        sx={{ display: 'block' }}>
                                        {project.description}
                                    </Typography>
                                }
                            />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>

            <Divider />

            <Box p={2}>
                <Button
                    fullWidth
                    variant='outlined'
                    startIcon={<LogoutIcon />}
                    onClick={handleLogout}
                    sx={{
                        textTransform: 'none',
                        borderColor: 'divider',
                        color: 'text.primary',
                    }}>
                    Logout
                </Button>
            </Box>
        </Box>
    );

    // Temporary overlay drawer for small screens, permanent drawer for md+
    if (!isMdUp) {
        return (
            <Drawer
                variant='temporary'
                open={drawerOpen}
                onClose={onDrawerToggle}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: 'block', md: 'none' },
                    '& .MuiDrawer-paper': { width: drawerWidth },
                }}>
                {drawerContent}
            </Drawer>
        );
    }

    // md+ permanent drawer: control open/closed by width (when closed we set width 0 and collapse)
    return (
        <Box
            component='nav'
            sx={{ width: drawerOpen ? drawerWidth : 0, flexShrink: 0 }}>
            <Drawer
                variant='permanent'
                open
                PaperProps={{
                    style: {
                        width: drawerOpen ? drawerWidth : 0,
                        boxSizing: 'border-box',
                    },
                }}
                sx={{
                    '& .MuiDrawer-paper': {
                        width: drawerOpen ? drawerWidth : 0,
                        transition: 'width 200ms ease',
                    },
                }}>
                {drawerContent}
            </Drawer>
        </Box>
    );
}
