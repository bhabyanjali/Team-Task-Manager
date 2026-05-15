import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, FolderKanban, Search, X, Trash2, Edit2, Users, CheckSquare, ArrowRight } from 'lucide-react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const COLORS = ['#4f63ff','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#6366f1']
const PRIORITIES = ['low','medium','high','critical']
const STATUSES = ['active','completed','on-hold','cancelled']

function ProjectModal({ project, onClose, onSaved }) {
  const [form, setForm] = useState(project || { name: '', description: '', priority: 'medium', status: 'active', color: '#4f63ff', dueDate: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (project) {
        const { data } = await api.put(`/projects/${project._id}`, form)
        onSaved(data.project, 'update')
        toast.success('Project updated')
      } else {
        const { data } = await api.post('/projects', form)
        onSaved(data.project, 'create')
        toast.success('Project created!')
      }
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save project')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div className="w-full max-w-md bg-surface-2 rounded-2xl border border-white/10 shadow-2xl"
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <h2 className="font-semibold text-white text-lg">{project ? 'Edit Project' : 'New Project'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="label">Project Name *</label>
            <input className="input" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))}
              placeholder="My Awesome Project" required />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={2} value={form.description}
              onChange={e => setForm(p => ({...p, description: e.target.value}))}
              placeholder="What is this project about?" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={e => setForm(p => ({...p, priority: e.target.value}))}>
                {PRIORITIES.map(p => <option key={p} value={p} className="bg-surface-3 capitalize">{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => setForm(p => ({...p, status: e.target.value}))}>
                {STATUSES.map(s => <option key={s} value={s} className="bg-surface-3 capitalize">{s.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Due Date</label>
            <input type="date" className="input" value={form.dueDate ? form.dueDate.split('T')[0] : ''}
              onChange={e => setForm(p => ({...p, dueDate: e.target.value}))} />
          </div>
          <div>
            <label className="label">Color</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setForm(p => ({...p, color: c}))}
                  className={`w-8 h-8 rounded-lg border-2 transition-all ${form.color === c ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : project ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

function ProjectCard({ project, onEdit, onDelete }) {
  const total = Object.values(project.taskCounts || {}).reduce((a, b) => a + b, 0)
  const done = project.taskCounts?.done || 0
  const progress = total > 0 ? Math.round((done / total) * 100) : 0

  const statusBadge = {
    active: 'bg-emerald-500/20 text-emerald-300',
    completed: 'bg-brand-500/20 text-brand-300',
    'on-hold': 'bg-amber-500/20 text-amber-300',
    cancelled: 'bg-red-500/20 text-red-300'
  }

  return (
    <motion.div layout className="card hover:border-white/10 transition-all duration-300 group flex flex-col">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: project.color + '25', border: `1px solid ${project.color}40` }}>
            <FolderKanban size={18} style={{ color: project.color }} />
          </div>
          <div>
            <h3 className="font-semibold text-white group-hover:text-brand-300 transition-colors text-sm leading-tight">{project.name}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${statusBadge[project.status]}`}>
              {project.status.replace('-', ' ')}
            </span>
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(project)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <Edit2 size={14} />
          </button>
          <button onClick={() => onDelete(project)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {project.description && (
        <p className="text-xs text-slate-500 mb-3 line-clamp-2">{project.description}</p>
      )}

      <div className="mt-auto">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-slate-500">{done}/{total} tasks</span>
          <span className="text-slate-400 font-mono">{progress}%</span>
        </div>
        <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden mb-3">
          <div className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%`, backgroundColor: project.color }} />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Users size={12} />
            <span>{project.members?.length || 0} members</span>
          </div>
          <Link to={`/projects/${project._id}`}
            className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 font-medium transition-colors">
            Open <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

export default function ProjectsPage() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editProject, setEditProject] = useState(null)

  useEffect(() => {
    api.get('/projects').then(r => setProjects(r.data.projects)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const filtered = projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

  const handleSaved = (project, type) => {
    if (type === 'create') setProjects(prev => [project, ...prev])
    else setProjects(prev => prev.map(p => p._id === project._id ? project : p))
  }

  const handleDelete = async (project) => {
    if (!confirm(`Delete "${project.name}"? This will delete all tasks too.`)) return
    try {
      await api.delete(`/projects/${project._id}`)
      setProjects(prev => prev.filter(p => p._id !== project._id))
      toast.success('Project deleted')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    }
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <p className="text-slate-400 text-sm mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => { setEditProject(null); setShowModal(true) }} className="btn-primary">
          <Plus size={18} /> New Project
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input className="input pl-10 max-w-sm" placeholder="Search projects..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-48 rounded-2xl bg-surface-2 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <FolderKanban size={48} className="mx-auto text-slate-600 mb-3" />
          <h3 className="text-slate-400 font-medium mb-1">{search ? 'No matching projects' : 'No projects yet'}</h3>
          <p className="text-slate-500 text-sm mb-4">{search ? 'Try a different search' : 'Create your first project to get started'}</p>
          {!search && <button onClick={() => setShowModal(true)} className="btn-primary mx-auto"><Plus size={16} />Create Project</button>}
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map(project => (
              <motion.div key={project._id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                <ProjectCard project={project} onEdit={p => { setEditProject(p); setShowModal(true) }} onDelete={handleDelete} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <AnimatePresence>
        {showModal && (
          <ProjectModal project={editProject} onClose={() => { setShowModal(false); setEditProject(null) }} onSaved={handleSaved} />
        )}
      </AnimatePresence>
    </div>
  )
}
