
import { useState } from 'react'
import { Toaster, toast } from 'sonner'
import './App.css'

// Import reusable components
import StatusCard from './components/StatusCard'
import ApiForm from './components/ApiForm'
import ApiList from './components/ApiList'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import DeleteConfirmationModal from './components/DeleteConfirmationModal'

// Import shared TypeScript interface
import type { ApiMonitor } from './types/api'

function App() {

  // 1. API state management
  const [apis, setApis] = useState<ApiMonitor[]>([
    {
      id: 1,
      name: 'Payment API',
      url: 'https://example.com/payment',
      status: 'Online'
    },
    {
      id: 2,
      name: 'User API',
      url: 'https://example.com/users',
      status: 'Offline'
    }
  ])

  // 2. Input field and editing states
  const [apiName, setApiName] = useState<string>('')
  const [apiUrl, setApiUrl] = useState<string>('')
  const [editingId, setEditingId] = useState<number | null>(null)

  // Delete confirmation modal state
  const [selectedApi, setSelectedApi] =
    useState<ApiMonitor | null>(null)

  // 3. Validation error states
  const [nameError, setNameError] = useState<string>('')
  const [urlError, setUrlError] = useState<string>('')

  // 4. Calculate dashboard counts
  const totalApis = apis.length

  const onlineApis = apis.filter(
    api => api.status === 'Online'
  ).length

  const offlineApis = apis.filter(
    api => api.status === 'Offline'
  ).length

  const pendingApis = apis.filter(
    api => api.status === 'Pending'
  ).length

  // 5. CREATE and UPDATE operations
  function addApi() {

    const name = apiName.trim()
    const url = apiUrl.trim()

    let nameMessage = ''
    let urlMessage = ''

    // Validate API name
    const urlPattern =
      /https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,}(?:[/:?#\s]|$)/i

    if (!name) {
      nameMessage = 'Please enter an API name'
    } else if (urlPattern.test(name)) {
      nameMessage = 'Please enter a valid API name, not a URL'
    } else if (name.length < 3 || name.length > 100) {
      nameMessage = 'API name must contain 3 to 100 characters'
    }

    // Validate API URL
    if (!url) {
      urlMessage = 'Please enter an API URL'
    } else {
      try {

        if (!/^https?:\/\//i.test(url)) {
          throw new Error('Invalid URL format')
        }

        const parsedUrl = new URL(url)

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
          throw new Error('Invalid protocol')
        }

      } catch {
        urlMessage = 'Please enter a valid HTTP or HTTPS URL'
      }
    }

    // Update validation error states
    setNameError(nameMessage)
    setUrlError(urlMessage)

    // Stop operation if validation fails
    if (nameMessage || urlMessage) {
      return
    }

    // UPDATE existing API
    if (editingId !== null) {

      setApis(previous =>
        previous.map(api =>
          api.id === editingId
            ? {
                ...api,
                name: name,
                url: url,
                status: api.url === url
                  ? api.status
                  : 'Pending'
              }
            : api
        )
      )

      // UPDATE notification - Blue
      toast.info('API updated successfully', {
        description: `${name} configuration has been updated.`
      })

    } else {

      // CREATE new API
      const newApi: ApiMonitor = {
        id: Date.now(),
        name: name,
        url: url,
        status: 'Pending'
      }

      // Add new API to state
      setApis(previous => [...previous, newApi])

      // CREATE notification - Green
      toast.success('API registered successfully', {
        description: `${name} has been added to your workspace.`
      })
    }

    // Reset form after successful operation
    cancelEdit()
  }

  // 6. EDIT operation
  function editApi(api: ApiMonitor) {

    setEditingId(api.id)
    setApiName(api.name)
    setApiUrl(api.url)

    // Clear previous validation errors
    setNameError('')
    setUrlError('')
  }

  // 7. Cancel editing and reset form
  function cancelEdit() {

    setEditingId(null)
    setApiName('')
    setApiUrl('')

    // Clear validation errors
    setNameError('')
    setUrlError('')
  }

  // 8. Actual DELETE operation
  function deleteApi(id: number) {

    // Find the API to delete
    const apiToDelete = apis.find(api => api.id === id)

    // Stop if the API does not exist
    if (!apiToDelete) {
      return
    }

    // Remove the selected API
    setApis(previous =>
      previous.filter(api => api.id !== id)
    )

    // Reset form if the edited API is deleted
    if (editingId === id) {
      cancelEdit()
    }

    // DELETE notification - Red
    toast.success('API deleted successfully', {
      description: `${apiToDelete.name} has been removed from your workspace.`,

      className: 'delete-toast',

      style: {
        background: '#450a0a',
        color: '#fca5a5',
        border: '1px solid #991b1b'
      }
    })
  }

  // ========================================
  // 9. DELETE CONFIRMATION MODAL OPERATIONS
  // ========================================

  // Open confirmation modal
  function requestDelete(id: number) {

    const api = apis.find(api => api.id === id)

    if (api) {
      setSelectedApi(api)
    }
  }

  // Cancel deletion and close modal
  function cancelDelete() {

    setSelectedApi(null)
  }

  // Confirm deletion
  function confirmDelete() {

    if (!selectedApi) {
      return
    }

    // Execute actual deletion
    deleteApi(selectedApi.id)

    // Close confirmation modal
    setSelectedApi(null)
  }

  // 10. User interface
  return (
    <>
      {/* Global toast notification configuration */}
      <Toaster
        position="top-right"
        theme="dark"
        richColors
        closeButton
        duration={4000}
      />

      <div className="app-layout">

        {/* Sidebar */}
        <Sidebar />

        {/* Main content */}
        <main className="main-content">

          {/* Navbar */}
          <Navbar />

          <div className="dashboard-content">

            {/* Dashboard heading */}
            <div className="dashboard-heading">
              <h1>Overview</h1>
              <p>Intelligent API Monitoring Platform</p>
              <p>Monitor. Detect. Diagnose.</p>
            </div>

            {/* Dashboard cards */}
            <div className="status-grid">

              <StatusCard
                title="Total APIs"
                value={totalApis}
              />

              <StatusCard
                title="Online APIs"
                value={onlineApis}
              />

              <StatusCard
                title="Offline APIs"
                value={offlineApis}
              />

              <StatusCard
                title="Pending APIs"
                value={pendingApis}
              />

            </div>

            {/* API registration form */}
            <ApiForm
              apiName={apiName}
              apiUrl={apiUrl}
              editingId={editingId}

              nameError={nameError}
              urlError={urlError}

              setApiName={value => {
                setApiName(value)
                setNameError('')
              }}

              setApiUrl={value => {
                setApiUrl(value)
                setUrlError('')
              }}

              addApi={addApi}
              cancelEdit={cancelEdit}
            />

            {/* Registered API listing */}
            <ApiList
              apis={apis}
              editApi={editApi}
              deleteApi={requestDelete}
            />

          </div>

        </main>

      </div>

      {/* Delete confirmation modal */}
      {selectedApi && (
        <DeleteConfirmationModal
          api={selectedApi}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      )}

    </>
  )
}

export default App
