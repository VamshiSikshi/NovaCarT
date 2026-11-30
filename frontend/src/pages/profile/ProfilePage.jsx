import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import '../../styles/profile.css'
import {
  getMyProfile,
  updateMyProfile,
} from '../../services/profileService'

function ProfilePage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    bio: '',
    profileImage: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    const loadProfile = async () => {
      setError('')

      try {
        const data = await getMyProfile()

        setProfile({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          phone: data.phone || '',
          bio: data.bio || '',
          profileImage: data.profileImage || '',
        })

        setImageError(false)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load profile.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }))

    if (name === 'profileImage') {
      setImageError(false)
    }

    setError('')
    setSuccess('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')
    setSaving(true)

    try {
      const updatedProfile = await updateMyProfile(profile)

      setProfile({
        firstName: updatedProfile.firstName || '',
        lastName: updatedProfile.lastName || '',
        phone: updatedProfile.phone || '',
        bio: updatedProfile.bio || '',
        profileImage: updatedProfile.profileImage || '',
      })

      setImageError(false)
      setSuccess('Profile updated successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <main className="profile-page">
        <div className="profile-container">
          <div className="profile-loading">
            <span className="profile-spinner" />
            <p>Loading profile...</p>
          </div>
        </div>
      </main>
    )
  }

  const fullDisplayName =
    [profile.firstName, profile.lastName].filter(Boolean).join(' ') ||
    user?.username ||
    'NovaCart Member'

  return (
    <main className="profile-page">
      <div className="profile-container">
        <header className="profile-heading">
          <p className="profile-eyebrow">NOVACART / ACCOUNT</p>
          <h1>
            My Profile<span>.</span>
          </h1>
          <p>
            Manage your personal information, contact details, and public bio.
          </p>
        </header>

        {error && (
          <div className="profile-error" role="alert">
            <span>!</span>
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="profile-success" role="status">
            <span>✓</span>
            <p>{success}</p>
          </div>
        )}

        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="profile-avatar-section">
            {profile.profileImage && !imageError ? (
              <img
                src={profile.profileImage}
                alt="Profile"
                className="profile-avatar"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="profile-avatar profile-avatar-placeholder">
                {user?.username?.charAt(0).toUpperCase() || '?'}
              </div>
            )}

            <div className="profile-avatar-info">
              <h2>{fullDisplayName}</h2>
              <p>Update your profile details and avatar below.</p>
            </div>
          </div>

          <div className="profile-account-info">
            <div className="profile-account-tile">
              <span>Username</span>
              <strong>{user?.username || '—'}</strong>
            </div>

            <div className="profile-account-tile">
              <span>Email</span>
              <strong>{user?.email || '—'}</strong>
            </div>
          </div>

          <div className="profile-fields">
            <div className="profile-field">
              <label htmlFor="firstName">First name</label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                value={profile.firstName}
                onChange={handleChange}
                maxLength={50}
                disabled={saving}
                placeholder="Enter your first name"
              />
            </div>

            <div className="profile-field">
              <label htmlFor="lastName">Last name</label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                value={profile.lastName}
                onChange={handleChange}
                maxLength={50}
                disabled={saving}
                placeholder="Enter your last name"
              />
            </div>

            <div className="profile-field">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={profile.phone}
                onChange={handleChange}
                maxLength={15}
                disabled={saving}
                placeholder="Enter your phone number"
              />
            </div>

            <div className="profile-field profile-field-full">
              <label htmlFor="profileImage">Profile image URL</label>
              <input
                id="profileImage"
                name="profileImage"
                type="url"
                value={profile.profileImage}
                onChange={handleChange}
                maxLength={500}
                disabled={saving}
                placeholder="https://example.com/profile.jpg"
              />
            </div>

            <div className="profile-field profile-field-full">
              <div className="profile-label-row">
                <label htmlFor="bio">Bio</label>
                <span className="profile-char-count">
                  {profile.bio.length}/500
                </span>
              </div>

              <textarea
                id="bio"
                name="bio"
                value={profile.bio}
                onChange={handleChange}
                maxLength={500}
                disabled={saving}
                placeholder="Tell us a little about yourself"
                rows={4}
              />
            </div>
          </div>

          <div className="profile-actions">
            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              <span>{saving ? 'Saving...' : 'Save changes'}</span>
              <span>→</span>
            </button>

            <button
              type="button"
              className="profile-back-button"
              onClick={() => navigate('/products')}
              disabled={saving}
            >
              ← Back to products
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}

export default ProfilePage