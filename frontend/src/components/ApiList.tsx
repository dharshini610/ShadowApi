import type { ApiMonitor } from '../types/api'
import './ApiList.css'

interface ApiListProps {
  apis: ApiMonitor[]
  editApi: (api: ApiMonitor) => void
  deleteApi: (id: string) => void
}

function ApiList({
  apis,
  editApi,
  deleteApi
}: ApiListProps) {
  return (
    <section className="api-list">

      {/* Table header */}
      <div className="api-list-header">
        <div>
          <h2>Registered APIs</h2>
          <p>Manage and monitor your API endpoints.</p>
        </div>

        <span className="api-count">
          {apis.length} APIs
        </span>
      </div>

      {/* Empty state */}
      {apis.length === 0 ? (
        <div className="api-empty-state">
          <h3>No APIs registered</h3>
          <p>Register your first API to get started.</p>
        </div>
      ) : (

        <div className="api-table-wrapper">
          <table className="api-table">

            <thead>
              <tr>
                <th scope="col">API Name / Endpoint</th>
                <th scope="col">Status</th>
                <th scope="col">Latency</th>
                <th scope="col">Last Checked</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>

            <tbody>
              {apis.map(api => (
                <tr key={api.id}>

                  <td>
                    <div className="api-details">
                      <span className="api-name">
                        {api.name}
                      </span>

                      <span className="api-url">
                        {api.url}
                      </span>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`status-badge status-${api.status.toLowerCase()}`}
                    >
                      <span
                        className="status-dot"
                        aria-hidden="true"
                      />
                      {api.status}
                    </span>
                  </td>

                  <td className="api-placeholder">
                    —
                  </td>

                  <td className="api-placeholder">
                    —
                  </td>

                  <td>
                    <div className="api-actions">

                      <button
                        type="button"
                        className="api-edit-btn"
                        aria-label={`Edit ${api.name}`}
                        onClick={() => editApi(api)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="api-delete-btn"
                        aria-label={`Delete ${api.name}`}
                        onClick={() => deleteApi(api.id)}
                      >
                        Delete
                      </button>

                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

      {/* Table footer */}
      <div className="api-list-footer">
        Showing {apis.length} registered APIs
      </div>

    </section>
  )
}

export default ApiList