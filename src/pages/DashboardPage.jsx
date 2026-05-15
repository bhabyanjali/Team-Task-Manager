import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { format, isAfter } from 'date-fns'
import {
  LayoutDashboard, FolderKanban, CheckSquare, AlertTriangle,
  TrendingUp, Clock, ArrowRight, Flame, Target
} from 'lucide-react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }
const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }

const statusColors = {
  todo: 'bg-slate-500', 'in-progress': 'bg-blue-500', review: 'bg-amber-500', done: 'bg-emerald-500'
}
const priorityColors = {
  low: 'text-slate-400', medium: 'text-sky-400', high: 'text-orange-400', critical: 'text-red-400'
}

function StatCard({ icon: Icon, label, value, sub, color, delay }) {
  return (
    <motion.div variants={fadeUp} className="card flex items-start gap-4">
      <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center shrink-0`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-sm text-slate-400">{label}</div>
        {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
      </div>
    </motion.div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard').then(r => setStats(r.data.stats)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  if (loading) return (
    <div className="p-6 space-y-4">
      {[1,2,3,4].map(i => <div key={i} className="h-20 rounded-2xl bg-surface-2 animate-pulse" />)}
    </div>
  )

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div className="mb-7" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          {greeting}, <span className="text-gradient">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-slate-400 mt-1 text-sm">Here's what's happening with your projects today.</p>
      </motion.div>

      {/* Stat Cards */}
      <motion.div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7"
        variants={stagger} initial="hidden" animate="visible">
        <StatCard icon={FolderKanban} label="Active Projects" value={stats?.projects?.active || 0}
          sub={`${stats?.projects?.total || 0} total`} color="bg-brand-600/70" />
        <StatCard icon={CheckSquare} label="Total Tasks" value={stats?.tasks?.total || 0}
          sub={`${stats?.tasks?.done || 0} done`} color="bg-emerald-600/70" />
        <StatCard icon={Clock} label="In Progress" value={stats?.tasks?.['in-progress'] || 0}
          sub={`${stats?.tasks?.review || 0} in review`} color="bg-amber-600/70" />
        <StatCard icon={AlertTriangle} label="Overdue" value={stats?.tasks?.overdue || 0}
          sub="Need attention" color="bg-red-600/70" />
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* My Tasks Summary */}
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target size={18} className="text-brand-400" />
              <h2 className="font-semibold text-white">My Tasks</h2>
            </div>
            <Link to="/tasks" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-2.5">
            {[
              { label: 'To Do', key: 'todo', color: 'bg-slate-500' },
              { label: 'In Progress', key: 'in-progress', color: 'bg-blue-500' },
              { label: 'In Review', key: 'review', color: 'bg-amber-500' },
              { label: 'Done', key: 'done', color: 'bg-emerald-500' }
            ].map(({ label, key, color }) => {
              const count = stats?.myTasks?.[key] || 0
              const total = stats?.myTasks?.total || 1
              return (
                <div key={key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{label}</span>
                    <span className="text-slate-300 font-medium">{count}</span>
                  </div>
                  <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden">
                    <motion.div className={`h-full ${color} rounded-full`}
                      initial={{ width: 0 }} animate={{ width: `${(count / total) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.3 }} />
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>

        {/* Project Progress */}
        <motion.div className="card lg:col-span-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-brand-400" />
              <h2 className="font-semibold text-white">Project Progress</h2>
            </div>
            <Link to="/projects" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              All projects <ArrowRight size={12} />
            </Link>
          </div>
          {stats?.projectStats?.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <FolderKanban size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">No projects yet</p>
              <Link to="/projects" className="text-brand-400 text-sm hover:underline">Create your first project →</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {(stats?.projectStats || []).map((proj) => (
                <Link key={proj._id} to={`/projects/${proj._id}`} className="block group">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: proj.color }} />
                      <span className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">{proj.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">{proj.done}/{proj.total} tasks</span>
                      <span className="text-xs font-mono text-slate-400">{proj.progress}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden">
                    <motion.div className="h-full rounded-full" style={{ backgroundColor: proj.color }}
                      initial={{ width: 0 }} animate={{ width: `${proj.progress}%` }}
                      transition={{ duration: 0.8, delay: 0.4 }} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </motion.div>

        {/* Overdue Tasks */}
        {stats?.overdueTasks?.length > 0 && (
          <motion.div className="card border-red-500/20" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <div className="flex items-center gap-2 mb-4">
              <Flame size={18} className="text-red-400" />
              <h2 className="font-semibold text-white">Overdue Tasks</h2>
              <span className="ml-auto text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">{stats.overdueTasks.length}</span>
            </div>
            <div className="space-y-2.5">
              {stats.overdueTasks.map(task => (
                <div key={task._id} className="flex items-start gap-3 p-2.5 rounded-xl bg-surface-3/50 border border-red-500/10">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm text-slate-200 font-medium truncate">{task.title}</div>
                    <div className="text-xs text-red-400 mt-0.5">{format(new Date(task.dueDate), 'MMM d, yyyy')}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Recent Tasks */}
        <motion.div className={`card ${stats?.overdueTasks?.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'}`}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-brand-400" />
              <h2 className="font-semibold text-white">Recent Activity</h2>
            </div>
          </div>
          {stats?.recentTasks?.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">No tasks yet</div>
          ) : (
            <div className="space-y-2">
              {(stats?.recentTasks || []).slice(0, 6).map(task => (
                <div key={task._id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-3/50 transition-colors group">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${statusColors[task.status] || 'bg-slate-500'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-slate-300 truncate group-hover:text-white transition-colors">{task.title}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {task.project && (
                      <span className="hidden sm:block text-xs text-slate-500 px-2 py-0.5 rounded-full bg-surface-3">
                        {task.project.name}
                      </span>
                    )}
                    <span className={`text-xs font-medium capitalize ${priorityColors[task.priority]}`}>{task.priority}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
