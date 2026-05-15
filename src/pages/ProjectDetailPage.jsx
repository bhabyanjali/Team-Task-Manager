import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { format } from 'date-fns'
import {
  ArrowLeft, Plus, Users, Settings, UserPlus, X, Search,
  AlertTriangle, Calendar, User, Flag, Edit2, MoreHorizontal
} from 'lucide-react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import TaskModal from '../components/TaskModal'
import { Avatar } from '../components/Layout'
import toast from 'react-hot-toast'

const COLUMNS = [
  { key: 'todo', label: 'To Do', color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20', dot: 'bg-slate-500' },
  { key: 'in-progress', label: 'In Progress', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', dot: 'bg-blue-500' },
  { key: 'review', label: 'In Review', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', dot: 'bg-amber-500' },
  { key: 'done', label: 'Done', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', dot: 'bg-emerald-500' }
]

const priorityIcon = { low: '🟢', medium: '🔵', high: '🟠', critical: '🔴' }
const priorityClass = { low: 'text-slate-400', medium: 'text-sky-400', high: 'text-orange-400', critical: 'text-red-400' }

function TaskCard({ task, onClick }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'
  return (
    <motion.div layout onClick={() => onClick(task)} whileHover={{ y: -2 }}
      className="bg-surface-2 border border-white/5 hover:border-white/10 rounded-xl p-3.5 cursor-pointer transition-all duration-200 group">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors leading-tight line-clamp-2">{task.title}</h4>
        <span className="text-xs shrink-0">{priorityIcon[task.priority]}</span>
      </div>
      {task.description && (
        <p className="text-xs text-slate-500 mb-2 line-clamp-1">{task.description}</p>
      )}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {task.assignee ? (
            <Avatar user={task.assignee} size="sm" />
          ) : (
            <div className="w-7 h-7 rounded-xl bg-surface-3 border border-white/5 flex items-center justify-center">
              <User size={12} className="text-slate-600" />
            </div>
          )}
          {task.dueDate && (
            <span className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-400' : 'text-slate-500'}`}>
              <Calendar size={10} />
              {format(new Date(task.dueDate), 'MMM d')}
            </span>
          )}
        </div>
        {isOverdue && <AlertTriangle size={12} className="text-red-400 shrink-0" />}
      </div>
    </motion.div>
  )
}

function AddMemberModal({ projectId, existingMembers, onClose, onAdded }) {
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState(null)

  useEffect(() => {
    if (search.length < 2) { setResults([]); return }
    const t = setTimeout(async () => {
      setLoading(true)
      try {
        const { data } = await api.get(`/users/search?q=${search}`)
        const existingIds = existingMembers.map(m => m.user._id)
        setResults(data.users.filter(u => !existingIds.includes(u._id)))
      } catch {} finally { setLoading(false) }
    }, 400)
    return () => clearTimeout(t)
  }, [search])

  const handleAdd = async (userId) => {
    setAdding(userId)
    try {
      const { data } = await api.post(`/projects/${projectId}/members`, { userId, role: 'member' })
      onAdded(data.project)
      toast.success('Member added!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member')
    } finally { setAdding(null) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div className="w-full max-w-sm bg-surface-2 rounded-2xl border border-white/10 shadow-2xl"
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <h3 className="font-semibold text-white">Add Member</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"><X size={16} /></button>
        </div>
        <div className="p-5">
          <div className="relative mb-4">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input className="input pl-9 text-sm" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." autoFocus />
          </div>
          <div className="space-y-2 min-h-[80px]">
            {loading && <p className="text-center text-slate-500 text-sm py-4">Searching...</p>}
            {!loading && search.length >= 2 && results.length === 0 && (
              <p className="text-center text-slate-500 text-sm py-4">No users found</p>
            )}
            {results.map(u => (
              <div key={u._id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-3 transition-colors">
                <Avatar user={u} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-200 truncate">{u.name}</div>
                  <div className="text-xs text-slate-500 truncate">{u.email}</div>
                </div>
                <button onClick={() => handleAdd(u._id)} disabled={adding === u._id}
                  className="btn-primary text-xs px-3 py-1.5">
                  {adding === u._id ? <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" /> : 'Add'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default function ProjectDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [taskModal, setTaskModal] = useState(null) // null | 'new' | task object
  const [showAddMember, setShowAddMember] = useState(false)
  const [activeColumn, setActiveColumn] = useState(null)
  const [view, setView] = useState('kanban') // kanban | list

  useEffect(() => {
    Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/tasks?project=${id}`)
    ]).then(([projRes, taskRes]) => {
      setProject(projRes.data.project)
      setTasks(taskRes.data.tasks)
    }).catch(() => navigate('/projects'))
    .finally(() => setLoading(false))
  }, [id])

  const isAdmin = project && (project.owner?._id === user?._id ||
    project.members?.find(m => m.user?._id === user?._id)?.role === 'admin')

  const handleTaskSaved = (task, type) => {
    if (type === 'create') setTasks(prev => [task, ...prev])
    else setTasks(prev => prev.map(t => t._id === task._id ? task : t))
  }

  const handleTaskDeleted = (taskId) => setTasks(prev => prev.filter(t => t._id !== taskId))

  const handleRemoveMember = async (memberId) => {
    if (!confirm('Remove this member?')) return
    try {
      await api.delete(`/projects/${id}/members/${memberId}`)
      setProject(prev => ({ ...prev, members: prev.members.filter(m => m.user._id !== memberId) }))
      toast.success('Member removed')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member')
    }
  }

  if (loading) return (
    <div className="p-6 space-y-4">
      <div className="h-10 w-48 rounded-xl bg-surface-2 animate-pulse" />
      <div className="grid grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-64 rounded-2xl bg-surface-2 animate-pulse" />)}
      </div>
    </div>
  )

  return (
    <div className="p-4 sm:p-6 max-w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-4 mb-6">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <Link to="/projects" className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all shrink-0 mt-0.5">
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl shrink-0" style={{ backgroundColor: project?.color + '30', border: `1px solid ${project?.color}50` }}>
                <div className="w-full h-full rounded-xl flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project?.color }} />
                </div>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white truncate">{project?.name}</h1>
            </div>
            {project?.description && <p className="text-slate-400 text-sm mt-1 ml-11">{project.description}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2 ml-11 sm:ml-0">
          {/* View toggle */}
          <div className="flex bg-surface-2 rounded-xl p-1 border border-white/5">
            {['kanban','list'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${view === v ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                {v}
              </button>
            ))}
          </div>
          {isAdmin && (
            <button onClick={() => setShowAddMember(true)} className="btn-secondary text-sm py-2">
              <UserPlus size={15} /> Add Member
            </button>
          )}
          <button onClick={() => { setActiveColumn('todo'); setTaskModal('new') }} className="btn-primary text-sm py-2">
            <Plus size={15} /> Task
          </button>
        </div>
      </div>

      {/* Members row */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="flex items-center gap-1.5">
          <Users size={14} className="text-slate-500" />
          <span className="text-xs text-slate-500">{project?.members?.length} member{project?.members?.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="flex -space-x-2">
          {project?.members?.slice(0, 6).map(m => (
            <div key={m.user._id} className="relative group">
              <Avatar user={m.user} size="sm" />
              {isAdmin && m.user._id !== project.owner._id && (
                <button onClick={() => handleRemoveMember(m.user._id)}
                  className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <X size={8} />
                </button>
              )}
            </div>
          ))}
        </div>
        {/* Task counts */}
        <div className="flex gap-2 ml-auto">
          {COLUMNS.map(col => {
            const count = tasks.filter(t => t.status === col.key).length
            return (
              <div key={col.key} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${col.bg} ${col.color}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                {count}
              </div>
            )
          })}
        </div>
      </div>

      {/* Kanban View */}
      {view === 'kanban' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 overflow-x-auto">
          {COLUMNS.map(col => {
            const colTasks = tasks.filter(t => t.status === col.key)
            return (
              <div key={col.key} className={`bg-surface-1 border ${col.border} rounded-2xl p-3 min-w-[260px]`}>
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${col.dot}`} />
                    <span className={`text-sm font-medium ${col.color}`}>{col.label}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${col.bg} ${col.color} font-mono`}>{colTasks.length}</span>
                  </div>
                  <button onClick={() => { setActiveColumn(col.key); setTaskModal('new') }}
                    className="p-1 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-all">
                    <Plus size={14} />
                  </button>
                </div>
                <div className="space-y-2 min-h-[100px]">
                  <AnimatePresence>
                    {colTasks.map(task => (
                      <motion.div key={task._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
                        <TaskCard task={task} onClick={t => setTaskModal(t)} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {colTasks.length === 0 && (
                    <div className="text-center py-6 text-slate-600 text-xs">Drop tasks here</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="card">
          <div className="hidden sm:grid grid-cols-12 gap-3 px-3 py-2 text-xs font-medium text-slate-500 uppercase tracking-wider mb-2 border-b border-white/5">
            <div className="col-span-5">Task</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Priority</div>
            <div className="col-span-2">Assignee</div>
            <div className="col-span-1">Due</div>
          </div>
          {tasks.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">No tasks yet</div>
          ) : (
            <div className="divide-y divide-white/5">
              {tasks.map(task => {
                const col = COLUMNS.find(c => c.key === task.status)
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'
                return (
                  <div key={task._id} onClick={() => setTaskModal(task)}
                    className="grid grid-cols-12 gap-3 px-3 py-3 hover:bg-surface-3/30 cursor-pointer transition-colors rounded-xl items-center">
                    <div className="col-span-12 sm:col-span-5">
                      <span className="text-sm text-slate-200 font-medium">{task.title}</span>
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${col?.bg} ${col?.color}`}>{col?.label}</span>
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <span className={`text-xs font-medium capitalize ${priorityClass[task.priority]}`}>{task.priority}</span>
                    </div>
                    <div className="col-span-2 sm:col-span-2">
                      {task.assignee ? <Avatar user={task.assignee} size="sm" /> : <span className="text-xs text-slate-600">—</span>}
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      {task.dueDate && (
                        <span className={`text-xs ${isOverdue ? 'text-red-400' : 'text-slate-500'}`}>
                          {format(new Date(task.dueDate), 'MMM d')}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {taskModal && (
          <TaskModal
            task={taskModal !== 'new' ? taskModal : null}
            projectId={id}
            projectMembers={project?.members || []}
            onClose={() => setTaskModal(null)}
            onSaved={handleTaskSaved}
            onDeleted={handleTaskDeleted}
          />
        )}
        {showAddMember && (
          <AddMemberModal
            projectId={id}
            existingMembers={project?.members || []}
            onClose={() => setShowAddMember(false)}
            onAdded={(updatedProject) => { setProject(updatedProject); setShowAddMember(false) }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
