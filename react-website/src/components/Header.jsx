import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';
import { auth, db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

const Header = ({ userName, onLocationClick }) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [locationText, setLocationText] = useState('Sector 62, Noida');
  const [photoURL, setPhotoURL] = useState(null);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    const applyLocation = () => {
      try {
        const raw = localStorage.getItem('userLocation');
        if (raw) {
          const loc = JSON.parse(raw);
          if (loc?.address || loc?.name) {
            setLocationText(loc.address || loc.name);
          }
        }
      } catch (_) {}
    };
    applyLocation();
    const storageHandler = () => applyLocation();
    const eventHandler = (e) => {
      try {
        const loc = e?.detail;
        if (loc && (loc.address || loc.name)) {
          setLocationText(loc.address || loc.name);
        } else {
          applyLocation();
        }
      } catch (_) { applyLocation(); }
    };
    window.addEventListener('userLocationUpdated', eventHandler);
    window.addEventListener('locationUpdated', eventHandler);
    window.addEventListener('storage', storageHandler);
    return () => {
      window.removeEventListener('userLocationUpdated', eventHandler);
      window.removeEventListener('locationUpdated', eventHandler);
      window.removeEventListener('storage', storageHandler);
    };
  }, []);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        setPhotoURL(null);
        setAvatarError(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        const data = snap.exists() ? snap.data() : {};
        const url = data.photoURL || user.photoURL || null;
        setPhotoURL(url);
        setAvatarError(false);
      } catch (_) {
        setPhotoURL(null);
      }
    });
    return () => unsub();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // hook up search navigation when available
    }
  };

  return (
    <header className="app-header">
      <div className="header-container">
        {/* Menu Icon */}
        <button
          className="menu-btn"
          onClick={() => navigate('/settings')}
          aria-label="Menu"
        >
          <span className="menu-icon">☰</span>
        </button>

        {/* Logo */}
        <div className="header-logo" onClick={() => navigate('/')}>
          <img src="/buddy_logo.png" alt="Buddy" className="logo-img" />
          <span className="logo-text">Buddy</span>
        </div>

        {/* Location */}
        <div
          role="button"
          className="location-bar"
          onClick={() => (typeof onLocationClick === 'function' ? onLocationClick() : navigate('/select-location'))}
          aria-label="Location"
        >
          <span className="loc-pin">📍</span>
          <div className="loc-texts" id="header-location">
            <div className="loc-label">Coming to</div>
            <div className="loc-main">
              <span className="loc-name" id="header-location-name">{locationText}</span>
              <span className="loc-caret">▾</span>
            </div>
          </div>
          <div className="loc-meta">
            <span className="loc-dot" />
            <span className="loc-eta">10 mins</span>
          </div>
        </div>

        {/* Search */}
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-container">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search for services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </form>

        {/* Profile: photo fallback to icon */}
        <button
          className="profile-btn"
          onClick={() => navigate('/settings')}
          aria-label="Profile"
        >
          {photoURL && !avatarError ? (
            <img
              src={photoURL}
              alt="Profile"
              className="header-avatar"
              onError={() => setAvatarError(true)}
              width={28}
              height={28}
            />
          ) : (
            <svg className="profile-icon-svg" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z" />
            </svg>
          )}
          {userName && (
            <span className="profile-label" title={userName}>
              {userName.split(' ')[0]}
            </span>
          )}
        </button>
      </div>

      {/* Optional dropdown (kept for future) */}
      {showMenu && (
        <div className="dropdown-menu">
          <div className="menu-overlay" onClick={() => setShowMenu(false)}></div>
          <div className="menu-content">
            <button onClick={() => { navigate('/'); setShowMenu(false); }}>🏠 Home</button>
            <button onClick={() => { navigate('/bookings'); setShowMenu(false); }}>📅 My Bookings</button>
            <button onClick={() => { navigate('/become-buddy'); setShowMenu(false); }}>🤝 Become a Buddy</button>
            <button onClick={() => { navigate('/help'); setShowMenu(false); }}>❓ Help & Support</button>
            <button onClick={() => { navigate('/settings'); setShowMenu(false); }}>⚙️ Settings</button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;


