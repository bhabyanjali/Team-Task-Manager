import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, MessageSquare, Trash2, Send, User } from 'lucide-react'
import { format } from 'date-fns'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Avatar } from './Layout'

const PRIORITIES = ['low','medium','high','critical']
const STATUSES = ['todo','in-progress','review','done']

export default function TaskModal({ task, projectId, projectMembers = [], onClose, onSaved, onDeleted }) {
  const { user } = useAuth()
  const [form, setForm] = useState(task || { title: '', description: '', status: 'todo', priority: 'medium', assignee: '', dueDate: '' })
  const [comments, setComments] = useState(task?.comments || [])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [commentLoading, setCommentLoading] = useState(false)
  const [fullTask, setFullTask] = useState(null)

  useEffect(() => {
    if (task?._id) {
      api.get(`/tasks/${task._id}`).then(r => {
        setFullTask(r.data.task)
        setComments(r.data.task.comments || [])
      }).catch(() => {})
    }
  }, [task?._id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = { ...form, project: projectId, assignee: form.assignee || null }
      if (task) {
        const { data } = await api.put(`/tasks/${task._id}`, payload)
        onSaved(data.task, 'update')
        toast.success('Task updated')
      } else {
        const { data } = await api.post('/tasks', payload)
        onSaved(data.task, 'create')
        toast.success('Task created!')
      }
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this task?')) return
    try {
      await api.delete(`/tasks/${task._id}`)
      onDeleted(task._id)
      toast.success('Task deleted')
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    }
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return
    setCommentLoading(true)
    try {
      const { data } = await api.post(`/tasks/${task._id}/comments`, { text: newComment })
      setComments(data.comments)
      setNewComment('')
    } catch (err) {
      toast.error('Failed to add comment')
    } finally {
      setCommentLoading(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/tasks/${task._id}/comments/${commentId}`)
      setComments(prev => prev.filter(c => c._id !== commentId))
    } catch {
      toast.error('Failed to delete comment')
    }
  }

  const statusLabel = { todo: 'To Do', 'in-progress': 'In Progress', review: 'In Review', done: 'Done' }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div className="w-full max-w-2xl bg-surface-2 rounded-2xl border border-white/10 shadow-2xl max-h-[90vh] flex flex-col"
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 shrink-0">
          <h2 className="font-semibold text-white text-lg">{task ? 'Edit Task' : 'New Task'}</h2>
          <div className="flex gap-2">
            {task && (
              <button onClick={handleDelete} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
                <Trash2 size={16} />
              </button>
            )}
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div>
              <label className="label">Task Title *</label>
              <input className="input text-base font-medium" value={form.title}
                onChange={e => setForm(p => ({...p, title: e.target.value}))}
                placeholder="What needs to be done?" required />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input resize-none" rows={3} value={form.description}
                onChange={e => setForm(p => ({...p, description: e.target.value}))}
                placeholder="Add more details..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={e => setForm(p => ({...p, status: e.target.value}))}>
                  {STATUSES.map(s => <option key={s} value={s} className="bg-surface-3">{statusLabel[s]}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Priority</label>
                <select className="input" value={form.priority} onChange={e => setForm(p => ({...p, priority: e.target.value}))}>
                  {PRIORITIES.map(p => <option key={p} value={p} className="bg-surface-3 capitalize">{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Assignee</label>
                <select className="input" value={form.assignee?._id || form.assignee || ''}
                  onChange={e => setForm(p => ({...p, assignee: e.target.value}))}>
                  <option value="" className="bg-surface-3">Unassigned</option>
                  {projectMembers.map(m => (
                    <option key={m.user._id} value={m.user._id} className="bg-surface-3">{m.user.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Due Date</label>
                <input type="date" className="input" value={form.dueDate ? form.dueDate.split('T')[0] : ''}
                  onChange={e => setForm(p => ({...p, dueDate: e.target.value}))} />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
                {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : task ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </form>

          {/* Comments section */}
          {task && (
            <div className="px-5 pb-5 border-t border-white/5">
              <div className="flex items-center gap-2 mt-4 mb-3">
                <MessageSquare size={16} className="text-slate-400" />
                <h3 className="text-sm font-medium text-slate-300">Comments ({comments.length})</h3>
              </div>

              <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                {comments.length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-3">No comments yet</p>
                )}
                {comments.map(c => (
                  <div key={c._id} className="flex gap-2.5 group">
                    <Avatar user={c.user} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs font-medium text-slate-300">{c.user?.name}</span>
                        <span className="text-xs text-slate-600">{format(new Date(c.createdAt), 'MMM d, h:mm a')}</span>
                        {c.user?._id === user?._id && (
                          <button onClick={() => handleDeleteComment(c._id)}
                            className="opacity-0 group-hover:opacity-100 ml-auto text-slate-600 hover:text-red-400 transition-all">
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-slate-400 mt-0.5">{c.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleComment} className="flex gap-2">
                <input className="input flex-1 text-sm py-2" value={newComment}
                  onChange={e => setNewComment(e.target.value)} placeholder="Add a comment..." />
                <button type="submit" disabled={commentLoading || !newComment.trim()}
                  className="btn-primary px-3 py-2">
                  {commentLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send size={15} />}
                </button>
              </form>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
