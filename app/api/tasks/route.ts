//// API route for task CRUD operations
//import type { NextApiRequest, NextApiResponse } from 'next';
//import { adminAuth, adminDb } from '@/lib/firebase-admin';

//async function verifyAuthToken(req: NextApiRequest) {
//  const token = req.cookies['auth-token'];
//  if (!token) {
//    throw new Error('No authentication token');
//  }

//  try {
//    const decodedToken = await adminAuth.verifyIdToken(token);
//    return decodedToken;
//  } catch (error) {
//    throw new Error('Invalid authentication token');
//  }
//}

//export default async function handler(req: NextApiRequest, res: NextApiResponse) {
//  try {
//    const user = await verifyAuthToken(req);
    
//    switch (req.method) {
//      case 'GET':
//        // Get tasks, optionally filtered by project
//        const { projectId } = req.query;
        
//        let query = adminDb.collection('tasks').orderBy('createdAt', 'desc');
        
//        if (projectId) {
//          // Verify the project belongs to the user
//          const projectDoc = await adminDb.collection('projects').doc(projectId as string).get();
//          if (!projectDoc.exists || projectDoc.data()?.userId !== user.uid) {
//            return res.status(404).json({ message: 'Project not found' });
//          }
          
//          query = query.where('projectId', '==', projectId);
//        } else {
//          // Get tasks for all user's projects
//          const userProjectsSnapshot = await adminDb
//            .collection('projects')
//            .where('userId', '==', user.uid)
//            .get();
          
//          const projectIds = userProjectsSnapshot.docs.map(doc => doc.id);
          
//          if (projectIds.length === 0) {
//            return res.status(200).json([]);
//          }
          
//          query = query.where('projectId', 'in', projectIds);
//        }
        
//        const tasksSnapshot = await query.get();
//        const tasks = tasksSnapshot.docs.map(doc => ({
//          id: doc.id,
//          ...doc.data(),
//        }));
        
//        res.status(200).json(tasks);
//        break;

//      case 'POST':
//        // Create a new task
//        const { title, status = 'todo', dueDate, projectId: newProjectId } = req.body;
        
//        if (!title || !newProjectId) {
//          return res.status(400).json({ message: 'Title and project ID are required' });
//        }
        
//        // Verify the project belongs to the user
//        const projectDoc = await adminDb.collection('projects').doc(newProjectId).get();
//        if (!projectDoc.exists || projectDoc.data()?.userId !== user.uid) {
//          return res.status(404).json({ message: 'Project not found' });
//        }
        
//        const newTask = {
//          title,
//          status,
//          dueDate: dueDate || null,
//          projectId: newProjectId,
//          createdAt: new Date().toISOString(),
//          updatedAt: new Date().toISOString(),
//        };
        
//        const taskRef = await adminDb.collection('tasks').add(newTask);
//        const task = { id: taskRef.id, ...newTask };
        
//        res.status(201).json(task);
//        break;

//      case 'PUT':
//        // Update a task
//        const { id } = req.query;
//        const updates = req.body;
        
//        if (!id) {
//          return res.status(400).json({ message: 'Task ID is required' });
//        }
        
//        // Get the task and verify it belongs to the user's project
//        const taskDoc = await adminDb.collection('tasks').doc(id as string).get();
//        if (!taskDoc.exists) {
//          return res.status(404).json({ message: 'Task not found' });
//        }
        
//        const taskData = taskDoc.data();
//        const projectCheck = await adminDb.collection('projects').doc(taskData!.projectId).get();
//        if (!projectCheck.exists || projectCheck.data()?.userId !== user.uid) {
//          return res.status(404).json({ message: 'Task not found' });
//        }
        
//        const updatedData = {
//          ...updates,
//          updatedAt: new Date().toISOString(),
//        };
        
//        await adminDb.collection('tasks').doc(id as string).update(updatedData);
        
//        const updatedTask = {
//          id: id as string,
//          ...taskData,
//          ...updatedData,
//        };
        
//        res.status(200).json(updatedTask);
//        break;

//      case 'DELETE':
//        // Delete a task
//        const { id: deleteId } = req.query;
        
//        if (!deleteId) {
//          return res.status(400).json({ message: 'Task ID is required' });
//        }
        
//        // Get the task and verify it belongs to the user's project
//        const deleteTaskDoc = await adminDb.collection('tasks').doc(deleteId as string).get();
//        if (!deleteTaskDoc.exists) {
//          return res.status(404).json({ message: 'Task not found' });
//        }
        
//        const deleteTaskData = deleteTaskDoc.data();
//        const deleteProjectCheck = await adminDb.collection('projects').doc(deleteTaskData!.projectId).get();
//        if (!deleteProjectCheck.exists || deleteProjectCheck.data()?.userId !== user.uid) {
//          return res.status(404).json({ message: 'Task not found' });
//        }
        
//        await adminDb.collection('tasks').doc(deleteId as string).delete();
        
//        res.status(200).json({ message: 'Task deleted successfully' });
//        break;

//      default:
//        res.status(405).json({ message: 'Method not allowed' });
//    }
//  } catch (error: any) {
//    console.error('Tasks API error:', error);
//    res.status(401).json({ message: error.message || 'Authentication required' });
//  }
//}