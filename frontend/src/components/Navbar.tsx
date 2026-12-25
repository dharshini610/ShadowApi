function Navbar() {
  return (
    <header className="navbar">

      {/* Left section */}
      <div className="navbar-left">
        <span>Workspace / Dashboard</span>
      </div>

      {/* Right section */}
      <div className="navbar-right">

        <button className="notification-btn" disabled>
          Notifications
        </button>

        <div className="user-avatar">
          D
        </div>

      </div>

    </header>
  )
}

export default Navbar