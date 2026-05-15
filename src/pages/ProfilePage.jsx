import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Shield, Lock, Save, Users, CheckSquare, FolderKanban, Edit2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { Avatar } from '../components/Layout'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [profileForm, setProfileForm] = useState({ name: user?.name || '' })
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [profileLoading, setProfileLoading] = useState(false)
  const [passLoading, setPassLoading] = useState(false)
  const [stats, setStats] = useState(null)
  const [editingName, setEditingName] = useState(false)

  useEffect(() => {
    api.get('/dashboard').then(r => setStats(r.data.stats)).catch(() => {})
  }, [])

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    setProfileLoading(true)
    try {
      const { data } = await api.put('/auth/update-profile', profileForm)
      updateUser(data.user)
      toast.success('Profile updated!')
      setEditingName(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally { setProfileLoading(false) }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (passForm.newPassword !== passForm.confirmPassword) {
      toast.error('New passwords do not match'); return
    }
    if (passForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters'); return
    }
    setPassLoading(true)
    try {
      await api.put('/auth/change-password', { currentPassword: passForm.currentPassword, newPassword: passForm.newPassword })
      toast.success('Password changed successfully!')
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setPassLoading(false) }
  }

  const myTaskStats = stats?.myTasks || {}

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <p className="text-slate-400 text-sm mt-0.5">Manage your account and preferences</p>
      </div>

      <div className="space-y-5">
        {/* Profile Card */}
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex items-start gap-4 mb-6">
            <div className="relative">
              <Avatar user={user} size="lg" />
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-surface-2" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user?.name}</h2>
              <p className="text-slate-400 text-sm">{user?.email}</p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <Shield size={13} className={user?.role === 'admin' ? 'text-brand-400' : 'text-slate-500'} />
                <span className={`text-xs font-medium capitalize px-2 py-0.5 rounded-full ${user?.role === 'admin' ? 'bg-brand-500/20 text-brand-300' : 'bg-surface-3 text-slate-400'}`}>
                  {user?.role}
                </span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6 p-4 rounded-xl bg-surface-3/50">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{stats?.projects?.total || 0}</div>
              <div className="text-xs text-slate-500 mt-0.5">Projects</div>
            </div>
            <div className="text-center border-x border-white/5">
              <div className="text-2xl font-bold text-white">{myTaskStats.total || 0}</div>
              <div className="text-xs text-slate-500 mt-0.5">My Tasks</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-400">{myTaskStats.done || 0}</div>
              <div className="text-xs text-slate-500 mt-0.5">Completed</div>
            </div>
          </div>

          {/* Edit name */}
          <form onSubmit={handleProfileSubmit} className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <User size={15} className="text-brand-400" /> Edit Profile
            </h3>
            <div>
              <label className="label">Full Name</label>
              <input className="input" value={profileForm.name}
                onChange={e => setProfileForm(p => ({...p, name: e.target.value}))}
                placeholder="Your full name" />
            </div>
            <div>
              <label className="label">Email</label>
              <div className="input bg-surface-4/50 text-slate-500 cursor-not-allowed flex items-center gap-2">
                <Mail size={14} className="text-slate-600" />
                {user?.email}
              </div>
              <p className="text-xs text-slate-600 mt-1">Email cannot be changed</p>
            </div>
            <button type="submit" disabled={profileLoading || profileForm.name === user?.name}
              className="btn-primary disabled:opacity-40">
              {profileLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={15} />}
              Save Changes
            </button>
          </form>
        </motion.div>

        {/* Change Password */}
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2 mb-4">
            <Lock size={15} className="text-brand-400" /> Change Password
          </h3>
          <form onSubmit={handlePasswordSubmit} className="space-y-3">
            <div>
              <label className="label">Current Password</label>
              <input type="password" className="input" value={passForm.currentPassword}
                onChange={e => setPassForm(p => ({...p, currentPassword: e.target.value}))}
                placeholder="Enter current password" />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" className="input" value={passForm.newPassword}
                onChange={e => setPassForm(p => ({...p, newPassword: e.target.value}))}
                placeholder="Min. 6 characters" />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" className="input" value={passForm.confirmPassword}
                onChange={e => setPassForm(p => ({...p, confirmPassword: e.target.value}))}
                placeholder="Repeat new password" />
            </div>
            <button type="submit" disabled={passLoading || !passForm.currentPassword || !passForm.newPassword}
              className="btn-primary disabled:opacity-40">
              {passLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Lock size={15} />}
              Change Password
            </button>
          </form>
        </motion.div>

        {/* Task breakdown */}
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2 mb-4">
            <CheckSquare size={15} className="text-brand-400" /> My Task Breakdown
          </h3>
          <div className="space-y-2.5">
            {[
              { label: 'To Do', key: 'todo', color: 'bg-slate-500' },
              { label: 'In Progress', key: 'in-progress', color: 'bg-blue-500' },
              { label: 'In Review', key: 'review', color: 'bg-amber-500' },
              { label: 'Done', key: 'done', color: 'bg-emerald-500' }
            ].map(({ label, key, color }) => {
              const count = myTaskStats[key] || 0
              const total = myTaskStats.total || 1
              return (
                <div key={key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{label}</span>
                    <span className="text-slate-300 font-medium">{count}</span>
                  </div>
                  <div className="h-2 bg-surface-3 rounded-full overflow-hidden">
                    <motion.div className={`h-full ${color} rounded-full`}
                      initial={{ width: 0 }} animate={{ width: `${(count / total) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.5 }} />
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
