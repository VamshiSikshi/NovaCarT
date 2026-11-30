import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import api from '../../api/axios'
import { useAuth } from '../../context/useAuth'
import { getMyProfile } from '../../services/profileService'
import '../../styles/navbar.css'

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()

  const [profileImage, setProfileImage] = useState('')
  const [imageError, setImageError] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setProfileImage('')
      setImageError(false)
      setCartCount(0)
      return
    }

    let active = true

    const loadHeaderMeta = async () => {
      try {
        const [profileResult, cartResult] = await Promise.allSettled([
          getMyProfile(),
          api.get('/api/cart'),
        ])

        if (!active) return

        if (profileResult.status === 'fulfilled') {
          setProfileImage(profileResult.value?.profileImage || '')
          setImageError(false)
        } else {
          setProfileImage('')
        }

        if (cartResult.status === 'fulfilled') {
          const items = cartResult.value?.data?.items || []
          const totalQty = items.reduce(
            (sum, item) => sum + Number(item.quantity || 0),
            0
          )
          setCartCount(totalQty)
        }
      } catch {
        if (active) setProfileImage('')
      }
    }

    loadHeaderMeta()

    return () => {
      active = false
    }
  }, [isAuthenticated, user])

  const closeMenu = () => setMobileOpen(false)

  const handleLogout = () => {
    closeMenu()
    logout()
  }

  return (
    <header className="site-header">
      <nav className="site-navbar" aria-label="Primary navigation">
        <Link to="/" className="site-brand" onClick={closeMenu}>
          <span className="site-brand-dot" aria-hidden="true" />
          Nova<span>Cart</span>
        </Link>

        <button
          type="button"
          className="navbar-menu-toggle"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? '×' : '☰'}
        </button>

        <div className={`site-nav-menu ${mobileOpen ? 'open' : ''}`}>
          <div className="site-nav-links">
            <NavLink
              to="/"
              end
              onClick={closeMenu}
              className={({ isActive }) =>
                `site-nav-link ${isActive ? 'active' : ''}`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/products"
              onClick={closeMenu}
              className={({ isActive }) =>
                `site-nav-link ${isActive ? 'active' : ''}`
              }
            >
              Products
            </NavLink>

            {isAuthenticated && (
              <>
                <NavLink
                  to="/cart"
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `site-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Cart
                  {cartCount > 0 && (
                    <span className="navbar-cart-badge">{cartCount}</span>
                  )}
                </NavLink>

                <NavLink
                  to="/orders"
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `site-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Orders
                </NavLink>
              </>
            )}

            {isAuthenticated && user?.role === 'ADMIN' && (
              <NavLink
                to="/admin"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `site-nav-link admin-link ${isActive ? 'active' : ''}`
                }
              >
                Admin
              </NavLink>
            )}
          </div>

          <div className="site-nav-actions">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="nav-login" onClick={closeMenu}>
                  Login
                </Link>

                <Link
                  to="/register"
                  className="nav-register"
                  onClick={closeMenu}
                >
                  Register
                </Link>
              </>
            ) : (
              <div className="navbar-account">
                <NavLink
                  to="/profile"
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `navbar-profile-link ${isActive ? 'active' : ''}`
                  }
                  title="Profile"
                  aria-label="Profile"
                >
                  {profileImage && !imageError ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="navbar-profile-image"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <span className="navbar-profile-placeholder">
                      {user?.username?.charAt(0).toUpperCase() || '?'}
                    </span>
                  )}
                  <span className="navbar-greeting">
                    Hi, {user?.username || 'User'}
                  </span>
                </NavLink>

                <NavLink
                  to="/settings"
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `navbar-settings-link ${isActive ? 'active' : ''}`
                  }
                  title="Settings"
                  aria-label="Settings"
                >
                  <svg
                    className="navbar-settings-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M19.4 15a1.7 1.7 0 0 0 .2 1.9l.1.1-2.7 2.7-.1-.1a1.7 1.7 0 0 0-1.9-.2 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.2l-.1.1-2.7-2.7.1-.1a1.7 1.7 0 0 0-.2-1.9 1.7 1.7 0 0 0-1.6-1h-.2v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.2-1.9l-.1-.1L7 4.2l.1.1A1.7 1.7 0 0 0 9 4.5 1.7 1.7 0 0 0 10 3v-.2h4V3a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.2l.1-.1 2.7 2.7-.1.1a1.7 1.7 0 0 0-.2 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                </NavLink>

                <button
                  type="button"
                  className="navbar-logout-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Navbar