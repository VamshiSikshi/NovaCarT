import { useState } from 'react'
import '../../styles/settings.css'
import { changePassword } from '../../services/authService'

function SettingsPage() {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
    setSuccess('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (form.newPassword !== form.confirmPassword) {
      setError('New password and confirm password must match.')
      return
    }

    setSaving(true)

    try {
      await changePassword(form)

      setForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })

      setSuccess('Password changed successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to change password.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="settings-page">
      <div className="settings-container">
        <header className="settings-heading">
          <p className="settings-eyebrow">NOVACART / ACCOUNT</p>
          <h1>
            Settings<span>.</span>
          </h1>
          <p>
            Manage your account security and keep your credentials up to date.
          </p>
        </header>

        {error && (
          <div className="settings-error" role="alert">
            <span>!</span>
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="settings-success" role="status">
            <span>✓</span>
            <p>{success}</p>
          </div>
        )}

        <section className="settings-section">
          <div className="settings-section-header">
            <div className="settings-section-badge">01</div>
            <div>
              <h2>Change Password</h2>
              <p>Update your password to keep your account secure.</p>
            </div>
          </div>

          <form className="settings-form" onSubmit={handleSubmit}>
            <div className="settings-field">
              <label htmlFor="currentPassword">Current password</label>
              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                value={form.currentPassword}
                onChange={handleChange}
                placeholder="Enter current password"
                disabled={saving}
                required
              />
            </div>

            <div className="settings-field">
              <label htmlFor="newPassword">New password</label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                value={form.newPassword}
                onChange={handleChange}
                placeholder="Enter new password"
                disabled={saving}
                required
              />
            </div>

            <div className="settings-field">
              <label htmlFor="confirmPassword">Confirm new password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter new password"
                disabled={saving}
                required
              />
            </div>

            <div className="settings-actions">
              <button
                type="submit"
                className="settings-save-button"
                disabled={saving}
              >
                <span>{saving ? 'Changing...' : 'Change password'}</span>
                <span>→</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  )
}

export default SettingsPage