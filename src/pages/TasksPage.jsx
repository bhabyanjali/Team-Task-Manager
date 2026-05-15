import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { format } from 'date-fns'
import { CheckSquare, Filter, Search, Plus, Calendar, AlertTriangle, X, ChevronDown } from 'lucide-react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import TaskModal from '../components/TaskModal'
import { Avatar } from '../components/Layout'

const STATUSES = ['todo','in-progress','review','done']
const PRIORITIES = ['low','medium','high','critical']
const statusLabel = { todo: 'To Do', 'in-progress': 'In Progress', review: 'In Review', done: 'Done' }
const statusColor = {
  todo: 'bg-slate-500/20 text-slate-300',
  'in-progress': 'bg-blue-500/20 text-blue-300',
  review: 'bg-amber-500/20 text-amber-300',
  done: 'bg-emerald-500/20 text-emerald-300'
}
const priorityColor = {
  low: 'text-slate-400 bg-slate-500/10',
  medium: 'text-sky-400 bg-sky-500/10',
  high: 'text-orange-400 bg-orange-500/10',
  critical: 'text-red-400 bg-red-500/10'
}
const priorityDot = { low: 'bg-slate-400', medium: 'bg-sky-400', high: 'bg-orange-400', critical: 'bg-red-400' }

export default function TasksPage() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [taskModal, setTaskModal] = useState(null)
  const [filters, setFilters] = useState({ status: '', priority: '', project: '', overdue: false, assignedToMe: false, search: '' })
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    Promise.all([api.get('/tasks'), api.get('/projects')])
      .then(([taskRes, projRes]) => {
        setTasks(taskRes.data.tasks)
        setProjects(projRes.data.projects)
      }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleTaskSaved = (task, type) => {
    if (type === 'create') setTasks(prev => [task, ...prev])
    else setTasks(prev => prev.map(t => t._id === task._id ? task : t))
  }
  const handleTaskDeleted = (id) => setTasks(prev => prev.filter(t => t._id !== id))

  const filtered = tasks.filter(t => {
    if (filters.status && t.status !== filters.status) return false
    if (filters.priority && t.priority !== filters.priority) return false
    if (filters.project && t.project?._id !== filters.project) return false
    if (filters.overdue && (new Date(t.dueDate) >= new Date() || t.status === 'done' || !t.dueDate)) return false
    if (filters.assignedToMe && t.assignee?._id !== user?._id) return false
    if (filters.search && !t.title.toLowerCase().includes(filters.search.toLowerCase())) return false
    return true
  })

  const activeFilters = Object.entries(filters).filter(([k, v]) => v && v !== '' && v !== false).length

  const clearFilter = (key) => setFilters(p => ({ ...p, [key]: key === 'overdue' || key === 'assignedToMe' ? false : '' }))

  // Get project members for task modal (use first project if no project filter)
  const selectedProject = projects.find(p => p._id === filters.project) || projects[0]

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">All Tasks</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {filtered.length} task{filtered.length !== 1 ? 's' : ''}{activeFilters > 0 ? ' (filtered)' : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary relative ${showFilters ? 'border-brand-500/30' : ''}`}>
            <Filter size={16} />
            Filters
            {activeFilters > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-brand-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {activeFilters}
              </span>
            )}
          </button>
          {selectedProject && (
            <button onClick={() => setTaskModal('new')} className="btn-primary">
              <Plus size={16} /> New Task
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input className="input pl-10 max-w-sm" placeholder="Search tasks..." value={filters.search}
          onChange={e => setFilters(p => ({...p, search: e.target.value}))} />
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div className="card mb-5" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="label">Status</label>
                <select className="input text-sm" value={filters.status} onChange={e => setFilters(p => ({...p, status: e.target.value}))}>
                  <option value="">All statuses</option>
                  {STATUSES.map(s => <option key={s} value={s} className="bg-surface-3">{statusLabel[s]}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Priority</label>
                <select className="input text-sm" value={filters.priority} onChange={e => setFilters(p => ({...p, priority: e.target.value}))}>
                  <option value="">All priorities</option>
                  {PRIORITIES.map(p => <option key={p} value={p} className="bg-surface-3 capitalize">{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Project</label>
                <select className="input text-sm" value={filters.project} onChange={e => setFilters(p => ({...p, project: e.target.value}))}>
                  <option value="">All projects</option>
                  {projects.map(p => <option key={p._id} value={p._id} className="bg-surface-3">{p.name}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="label">Quick Filters</label>
                <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-300">
                  <input type="checkbox" checked={filters.overdue} onChange={e => setFilters(p => ({...p, overdue: e.target.checked}))}
                    className="rounded border-white/20 bg-surface-3 text-brand-500 focus:ring-brand-500" />
                  Overdue only
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-300">
                  <input type="checkbox" checked={filters.assignedToMe} onChange={e => setFilters(p => ({...p, assignedToMe: e.target.checked}))}
                    className="rounded border-white/20 bg-surface-3 text-brand-500 focus:ring-brand-500" />
                  Assigned to me
                </label>
              </div>
            </div>
            {activeFilters > 0 && (
              <button onClick={() => setFilters({ status: '', priority: '', project: '', overdue: false, assignedToMe: false, search: '' })}
                className="mt-3 text-xs text-red-400 hover:text-red-300 transition-colors">Clear all filters</button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active filter chips */}
      {activeFilters > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {filters.status && (
            <span className="flex items-center gap-1 text-xs bg-surface-3 text-slate-300 px-2.5 py-1 rounded-full">
              {statusLabel[filters.status]} <button onClick={() => clearFilter('status')}><X size={11} /></button>
            </span>
          )}
          {filters.priority && (
            <span className="flex items-center gap-1 text-xs bg-surface-3 text-slate-300 px-2.5 py-1 rounded-full capitalize">
              {filters.priority} <button onClick={() => clearFilter('priority')}><X size={11} /></button>
            </span>
          )}
          {filters.project && (
            <span className="flex items-center gap-1 text-xs bg-surface-3 text-slate-300 px-2.5 py-1 rounded-full">
              {projects.find(p => p._id === filters.project)?.name} <button onClick={() => clearFilter('project')}><X size={11} /></button>
            </span>
          )}
          {filters.overdue && (
            <span className="flex items-center gap-1 text-xs bg-red-500/20 text-red-300 px-2.5 py-1 rounded-full">
              Overdue <button onClick={() => clearFilter('overdue')}><X size={11} /></button>
            </span>
          )}
          {filters.assignedToMe && (
            <span className="flex items-center gap-1 text-xs bg-brand-500/20 text-brand-300 px-2.5 py-1 rounded-full">
              Assigned to me <button onClick={() => clearFilter('assignedToMe')}><X size={11} /></button>
            </span>
          )}
        </div>
      )}

      {/* Task List */}
      {loading ? (
        <div className="space-y-2">
          {[1,2,3,4,5].map(i => <div key={i} className="h-16 rounded-xl bg-surface-2 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <CheckSquare size={48} className="mx-auto text-slate-600 mb-3" />
          <h3 className="text-slate-400 font-medium mb-1">No tasks found</h3>
          <p className="text-slate-500 text-sm">{activeFilters > 0 ? 'Try adjusting your filters' : 'Create a task to get started'}</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="hidden sm:grid grid-cols-12 gap-3 px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-white/5">
            <div className="col-span-5">Task</div>
            <div className="col-span-2">Project</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1">Priority</div>
            <div className="col-span-1">Assignee</div>
            <div className="col-span-1">Due</div>
          </div>
          <div className="divide-y divide-white/5">
            {filtered.map((task, i) => {
              const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'
              return (
                <motion.div key={task._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  onClick={() => setTaskModal(task)}
                  className="grid grid-cols-12 gap-3 px-5 py-3.5 hover:bg-surface-3/30 cursor-pointer transition-colors items-center">
                  <div className="col-span-12 sm:col-span-5 flex items-center gap-2.5">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${priorityDot[task.priority]}`} />
                    <span className="text-sm text-slate-200 font-medium line-clamp-1">{task.title}</span>
                  </div>
                  <div className="hidden sm:block col-span-2">
                    {task.project && (
                      <span className="text-xs text-slate-500 px-2 py-1 rounded-lg bg-surface-3 truncate max-w-full inline-block">
                        {task.project.name}
                      </span>
                    )}
                  </div>
                  <div className="hidden sm:block col-span-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor[task.status]}`}>{statusLabel[task.status]}</span>
                  </div>
                  <div className="hidden sm:block col-span-1">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${priorityColor[task.priority]}`}>{task.priority}</span>
                  </div>
                  <div className="hidden sm:block col-span-1">
                    {task.assignee ? <Avatar user={task.assignee} size="sm" /> : <span className="text-slate-600 text-xs">—</span>}
                  </div>
                  <div className="hidden sm:block col-span-1">
                    {task.dueDate && (
                      <span className={`text-xs flex items-center gap-1 ${isOverdue ? 'text-red-400' : 'text-slate-500'}`}>
                        {isOverdue && <AlertTriangle size={10} />}
                        {format(new Date(task.dueDate), 'MMM d')}
                      </span>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      )}

      <AnimatePresence>
        {taskModal && (
          <TaskModal
            task={taskModal !== 'new' ? taskModal : null}
            projectId={filters.project || selectedProject?._id || ''}
            projectMembers={selectedProject?.members || []}
            onClose={() => setTaskModal(null)}
            onSaved={handleTaskSaved}
            onDeleted={handleTaskDeleted}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
