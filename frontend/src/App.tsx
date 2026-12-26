
import { useState, useEffect } from 'react'
import { Toaster, toast } from 'sonner'

import './App.css'

// Import reusable components
import StatusCard from './components/StatusCard'
import ApiForm from './components/ApiForm'
import ApiList from './components/ApiList'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import DeleteConfirmationModal from './components/DeleteConfirmationModal'

// Import API services
import {
  getMonitors,
  createMonitor,
  updateMonitor,
  deleteMonitor
} from './services/monitorService'

// Import shared TypeScript interface
import type { ApiMonitor } from './types/api'


function App() {

  // ========================================
  // 1. API STATE MANAGEMENT
  // ========================================

  const [apis, setApis] = useState<ApiMonitor[]>([])


  // ========================================
  // 2. FORM AND EDITING STATES
  // ========================================

  const [apiName, setApiName] = useState<string>('')
  const [apiUrl, setApiUrl] = useState<string>('')

  const [editingId, setEditingId] =
    useState<string | null>(null)

  const [selectedApi, setSelectedApi] =
    useState<ApiMonitor | null>(null)


  // ========================================
  // 3. VALIDATION ERROR STATES
  // ========================================

  const [nameError, setNameError] = useState<string>('')
  const [urlError, setUrlError] = useState<string>('')


  // ========================================
  // 4. RETRIEVE API MONITORS FROM BACKEND
  // ========================================

  useEffect(() => {

    let ignore = false

    async function loadMonitors() {

      try {

        const data = await getMonitors()

        if (!ignore) {
          setApis(data)
        }

      } catch (error) {

        if (!ignore) {

          console.error('Failed to load monitors:', error)

          toast.error('Unable to load API monitors', {
            description: 'Please check the backend connection.'
          })

        }
      }
    }

    loadMonitors()

    // Cleanup when component unmounts
    return () => {
      ignore = true
    }

  }, [])


  // ========================================
  // 5. DASHBOARD STATUS COUNTS
  // ========================================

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


  // ========================================
  // 6. CREATE AND UPDATE OPERATIONS
  // FASTAPI + MONGODB
  // ========================================

  async function addApi() {

    const name = apiName.trim()
    const url = apiUrl.trim()

    let nameMessage = ''
    let urlMessage = ''


    // ----------------------------------------
    // Validate API name
    // ----------------------------------------

    const urlPattern =
      /https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,}(?:[/:?#\s]|$)/i

    if (!name) {

      nameMessage = 'Please enter an API name'

    } else if (urlPattern.test(name)) {

      nameMessage = 'Please enter a valid API name, not a URL'

    } else if (name.length < 3 || name.length > 100) {

      nameMessage = 'API name must contain 3 to 100 characters'

    }


    // ----------------------------------------
    // Validate API URL
    // ----------------------------------------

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


    // ========================================
    // UPDATE EXISTING API - PUT
    // ========================================

    if (editingId !== null) {

      try {

        // Send PUT request to backend
        const updatedApi = await updateMonitor(
          editingId,
          {
            name: name,
            url: url
          }
        )

        // Replace existing record using backend response
        setApis(previous =>
          previous.map(api =>
            api.id === updatedApi.id
              ? updatedApi
              : api
          )
        )

        // UPDATE notification - Blue
        toast.info('API updated successfully', {
          description:
            `${updatedApi.name} configuration has been updated.`
        })

      } catch (error) {

        console.error('Failed to update API:', error)

        toast.error('API update failed', {
          description:
            'Unable to update the API. Please try again.'
        })

        // Preserve form values if update fails
        return

      }

    } else {


      // ========================================
      // CREATE NEW API - POST
      // ========================================

      try {

        // Send POST request to backend
        const newApi = await createMonitor({
          name: name,
          url: url
        })

        // Add database response to React state
        setApis(previous => [...previous, newApi])

        // CREATE notification - Green
        toast.success('API registered successfully', {
          description:
            `${newApi.name} has been added to your workspace.`
        })

      } catch (error) {

        console.error('Failed to register API:', error)

        toast.error('API registration failed', {
          description:
            'Unable to save the API. Please try again.'
        })

        // Preserve form values if registration fails
        return

      }
    }

    // Reset form after successful operation
    cancelEdit()

  }


  // ========================================
  // 7. EDIT OPERATION
  // ========================================

  function editApi(api: ApiMonitor) {

    // Populate existing API details
    setEditingId(api.id)
    setApiName(api.name)
    setApiUrl(api.url)

    // Clear previous validation errors
    setNameError('')
    setUrlError('')

  }


  // ========================================
  // 8. CANCEL EDIT AND RESET FORM
  // ========================================

  function cancelEdit() {

    setEditingId(null)
    setApiName('')
    setApiUrl('')

    // Clear validation errors
    setNameError('')
    setUrlError('')

  }


  // ========================================
  // 9. DELETE OPERATION - FASTAPI + MONGODB
  // ========================================

  async function deleteApi(id: string): Promise<boolean> {

    // Find the selected API
    const apiToDelete = apis.find(
      api => api.id === id
    )

    // Stop if the API does not exist
    if (!apiToDelete) {
      return false
    }

    try {

      // Send DELETE request to backend
      await deleteMonitor(id)

      // Remove API from React state after backend success
      setApis(previous =>
        previous.filter(api => api.id !== id)
      )

      // Reset form if the deleted API is being edited
      if (editingId === id) {
        cancelEdit()
      }

      // DELETE notification - Red
      toast.success('API deleted successfully', {

        description:
          `${apiToDelete.name} has been removed from your workspace.`,

        className: 'delete-toast',

        style: {
          background: '#450a0a',
          color: '#fca5a5',
          border: '1px solid #991b1b'
        }

      })

      return true

    } catch (error) {

      console.error('Failed to delete API:', error)

      toast.error('API deletion failed', {
        description:
          'Unable to delete the API. Please try again.'
      })

      return false

    }
  }


  // ========================================
  // 10. DELETE CONFIRMATION MODAL
  // ========================================

  // Open confirmation modal
  function requestDelete(id: string) {

    const api = apis.find(
      api => api.id === id
    )

    if (api) {
      setSelectedApi(api)
    }

  }


  // Cancel deletion
  function cancelDelete() {

    setSelectedApi(null)

  }


  // Confirm deletion
  async function confirmDelete() {

    if (!selectedApi) {
      return
    }

    const isDeleted = await deleteApi(
      selectedApi.id
    )

    // Close modal only after successful deletion
    if (isDeleted) {
      setSelectedApi(null)
    }

  }


  // ========================================
  // 11. USER INTERFACE
  // ========================================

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


            {/* Dashboard status cards */}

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


            {/* API registration and editing form */}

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
