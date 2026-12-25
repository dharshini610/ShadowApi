function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <h2>ShadowAPI</h2>
        <p>Monitoring Platform</p>
      </div>

      <nav className="sidebar-nav">
        <button className="nav-item active">
          Dashboard
        </button>

        <button className="nav-item" disabled>
          API Monitors
        </button>

        <button className="nav-item" disabled>
          Incidents
        </button>

        <button className="nav-item" disabled>
          Analytics
        </button>

        <button className="nav-item" disabled>
          Alerts
        </button>

        <button className="nav-item" disabled>
          Settings
        </button>
      </nav>

      <div className="sidebar-footer">
        ShadowAPI v0.1
      </div>

    </aside>
  )
}

export default Sidebar