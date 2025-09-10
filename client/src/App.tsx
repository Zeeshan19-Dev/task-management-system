import { useEffect, useMemo, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import axios from 'axios';
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import classNames from 'classnames';

type Task = {
  _id: string;
  title: string;
  description: string;
  assignedTo: string;
  status: 'todo' | 'in_progress' | 'done';
  updatedAt: string;
};

type Activity = {
  _id: string;
  action: string;
  user: string;
  taskId: string;
  createdAt: string;
  meta?: any;
};

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5050';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<{ id: string; name: string }[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>('u1');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  const grouped = useMemo(() => ({
    todo: tasks.filter(t => t.status === 'todo'),
    in_progress: tasks.filter(t => t.status === 'in_progress'),
    done: tasks.filter(t => t.status === 'done'),
  }), [tasks]);

  useEffect(() => {
    (async () => {
      const [t, u, a] = await Promise.all([
        axios.get<Task[]>(`${API_BASE}/api/tasks`).then(r => r.data),
        axios.get(`${API_BASE}/api/users`).then(r => r.data),
        axios.get<Activity[]>(`${API_BASE}/api/activity`).then(r => r.data),
      ]);
      setTasks(t);
      setUsers(u);
      setActivity(a);
    })();
  }, []);

  useEffect(() => {
    const socket: Socket = io(API_BASE, { transports: ['websocket'] });
    socket.on('task:created', (task: Task) => setTasks(prev => [task, ...prev]));
    socket.on('task:updated', (task: Task) => setTasks(prev => prev.map(t => t._id === task._id ? task : t)));
    socket.on('task:deleted', (payload: { _id: string }) => setTasks(prev => prev.filter(t => t._id !== payload._id)));
    socket.on('activity:created', (evt: Activity) => setActivity(prev => [evt, ...prev].slice(0, 100)));
    return () => socket.close();
  }, []);

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    const destCol = destination.droppableId as Task['status'];
    const sourceCol = source.droppableId as Task['status'];
    if (destCol === sourceCol) return;
    const task = tasks.find(t => t._id === draggableId);
    if (!task) return;
    await axios.put(`${API_BASE}/api/tasks/${draggableId}`, { status: destCol, user: selectedUser });
  };

  const createTask = async () => {
    const title = prompt('Task title?');
    if (!title) return;
    await axios.post(`${API_BASE}/api/tasks`, { title, user: selectedUser, assignedTo: selectedUser });
  };

  const updateTask = async (task: Task) => {
    const title = prompt('New title', task.title);
    if (!title) return;
    await axios.put(`${API_BASE}/api/tasks/${task._id}`, { title, user: selectedUser });
  };

  const deleteTask = async (task: Task) => {
    if (!confirm('Delete task?')) return;
    await axios.delete(`${API_BASE}/api/tasks/${task._id}`, { data: { user: selectedUser } });
  };

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-900">
      <aside className={classNames('w-80 border-r bg-gradient-to-b from-slate-50 to-white p-5 space-y-4 transition-all', { 'hidden': !sidebarOpen })}>
        <h2 className="text-xl font-semibold tracking-tight mb-1">Activity</h2>
        <div className="space-y-2 max-h-[80vh] overflow-auto pr-1">
          {activity.map(a => {
            const formatActivityMessage = (action: string, meta: any) => {
              // Get task title from the task if available
              const task = tasks.find(t => t._id === a.taskId);
              const taskTitle = task?.title || meta.title || 'Unknown Task';
              
              switch (action) {
                case 'created':
                  return `Created task "${taskTitle}"`;
                case 'updated':
                  if (meta.assignedTo) {
                    const user = users.find(u => u.id === meta.assignedTo);
                    return `"${taskTitle}" assigned to ${user?.name || 'Unknown'}`;
                  }
                  if (meta.title) {
                    return `"${taskTitle}" title updated to "${meta.title}"`;
                  }
                  return `"${taskTitle}" updated`;
                case 'moved':
                  const fromStatus = meta.from?.replace('_', ' ') || 'unknown';
                  const toStatus = meta.to?.replace('_', ' ') || 'unknown';
                  return `"${taskTitle}" moved from ${fromStatus} to ${toStatus}`;
                case 'deleted':
                  return `Deleted task "${taskTitle}"`;
                default:
                  return `"${taskTitle}" ${action}`;
              }
            };

            return (
              <div key={a._id} className="text-sm border rounded-xl p-3 bg-white border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="font-medium capitalize">{a.action}</div>
                  <div className="text-[11px] text-slate-500">{new Date(a.createdAt).toLocaleString()}</div>
                </div>
                <div className="text-[12px] mt-3 text-slate-600 bg-slate-50/60 border border-slate-200 rounded-md p-2">
                  {formatActivityMessage(a.action, a.meta)}
                </div>
              </div>
            );
          })}
        </div>
      </aside>
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <button className="px-4 py-2 rounded-md bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm shadow-lg hover:from-indigo-500 hover:to-violet-500 active:translate-y-[1px] transition" onClick={createTask}>➕ New Task</button>
            <select className="border rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300/60 shadow-sm" value={selectedUser} onChange={e => setSelectedUser(e.target.value)}>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <button className="text-sm text-slate-600 px-3 py-2 rounded-md hover:bg-slate-100 active:translate-y-[1px]" onClick={() => setSidebarOpen(s => !s)}>{sidebarOpen ? 'Hide' : 'Show'} Activity</button>
        </div>
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-3 gap-8">
            {([
              { id: 'todo', title: 'Todo', headerClass: 'todo-header' },
              { id: 'in_progress', title: 'In Progress', headerClass: 'in-progress-header' },
              { id: 'done', title: 'Done', headerClass: 'done-header' },
            ] as const).map(col => (
              <Droppable droppableId={col.id} key={col.id}>
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className="bg-gradient-to-b from-white to-slate-50 rounded-2xl border border-slate-200 min-h-[70vh] p-6 shadow-sm">
                    <div className={`font-semibold mb-5 text-slate-800 flex items-center gap-2 tracking-wide ${col.headerClass}`}>
                      <span className="inline-flex h-2.5 w-2.5 rounded-full bg-slate-400"></span>
                      {col.title}
                    </div>
                    <div className="space-y-5">
                      {grouped[col.id].map((t, idx) => (
                        <Draggable key={t._id} draggableId={t._id} index={idx}>
                          {(p) => (
                            <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps} className="border border-slate-200 rounded-2xl p-5 bg-white shadow-sm hover:shadow-md transition ring-0 hover:ring-1 hover:ring-slate-200">
                              <div className="font-medium tracking-tight leading-6 text-slate-800">{t.title}</div>
                              <div className="mt-4 flex items-center gap-3">
                                <span className="text-xs text-slate-500">Assigned:</span>
                                <select
                                  className="text-xs border border-slate-300 rounded px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300/60 shadow-sm"
                                  value={t.assignedTo || ''}
                                  onChange={async (e) => {
                                    const assignedTo = e.target.value;
                                    await axios.put(`${API_BASE}/api/tasks/${t._id}`, { assignedTo, user: selectedUser });
                                  }}
                                >
                                  <option value="">—</option>
                                  {users.map(u => (
                                    <option key={u.id} value={u.id}>{u.name}</option>
                                  ))}
                                </select>
                              </div>
                              <div className="flex gap-1 mt-5 justify-end">
                                <button className="p-1.5 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded transition text-sm" onClick={() => updateTask(t)} title="Edit task">
                                  ✏️
                                </button>
                                <button className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition text-sm" onClick={() => deleteTask(t)} title="Delete task">
                                  🗑️
                                </button>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </DragDropContext>
      </main>
    </div>
  );
}

export default App;
