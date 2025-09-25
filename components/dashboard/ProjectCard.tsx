'use client';
import { useState } from 'react';
import { Project } from '@/lib/store';
import {
  Card,
  CardContent,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Chip,
  Box,
} from '@mui/material';
import { MoreVert, Edit, Delete, Assignment } from '@mui/icons-material';
import { format } from 'date-fns';

interface ProjectCardProps {
  project: Project;
  taskCount: number;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
  onSelect: (project: Project) => void;
}

export default function ProjectCard({
  project,
  taskCount,
  onEdit,
  onDelete,
  onSelect,
}: ProjectCardProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = (event: React.MouseEvent) => {
    event.stopPropagation();
    handleMenuClose();
    onEdit(project);
  };

  const handleDelete = (event: React.MouseEvent) => {
    event.stopPropagation();
    handleMenuClose();
    onDelete(project);
  };

  return (
    <Card
      className="cursor-pointer hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
      onClick={() => onSelect(project)}
    >
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Typography variant="h6" className="font-semibold text-gray-900 truncate">
            {project.name}
          </Typography>
          <IconButton size="small" onClick={handleMenuOpen}>
            <MoreVert />
          </IconButton>
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          className="mb-4 line-clamp-2"
        >
          {project.description || 'No description provided'}
        </Typography>

        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Chip
            icon={<Assignment />}
            label={`${taskCount} tasks`}
            size="small"
            variant="outlined"
            className="text-blue-600 border-blue-300"
          />
          <Typography variant="caption" color="text.secondary">
            {format(new Date(project.createdAt), 'MMM dd, yyyy')}
          </Typography>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem onClick={handleEdit}>
            <Edit fontSize="small" className="mr-2" />
            Edit
          </MenuItem>
          <MenuItem onClick={handleDelete}>
            <Delete fontSize="small" className="mr-2" />
            Delete
          </MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
}