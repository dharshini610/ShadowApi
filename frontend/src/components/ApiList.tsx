import type { ApiMonitor } from '../types/api'

// Define component props
interface ApiListProps {
  apis: ApiMonitor[]
  editApi: (api: ApiMonitor) => void
  deleteApi: (id: number) => void
}

function ApiList({
  apis,
  editApi,
  deleteApi
}: ApiListProps) {
  return (
    <div>
      <h2>Registered APIs</h2>

      {/* Empty state */}
      {apis.length === 0 && (
        <p>No APIs registered.</p>
      )}

      {/* Display API records */}
      {apis.map(api => (
        <div key={api.id}>
          <h3>{api.name}</h3>
          <p>{api.url}</p>
          <p>Status: {api.status}</p>

          <button onClick={() => editApi(api)}>
            Edit API
          </button>

          <button onClick={() => deleteApi(api.id)}>
            Delete API
          </button>
        </div>
      ))}
    </div>
  )
}

export default ApiList