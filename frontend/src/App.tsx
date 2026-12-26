
import { useState, useEffect, useRef } from 'react'
import { Toaster, toast } from 'sonner'

import './App.css'

// Import reusable components
import StatusCard from './components/StatusCard'
import ApiForm from './components/ApiForm'
import ApiList from './components/ApiList'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import DeleteConfirmationModal from './components/DeleteConfirmationModal'
import LoadingSkeleton from './components/LoadingSkeleton'
import ErrorState from './components/ErrorState'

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

  const [isLoading, setIsLoading] =
    useState<boolean>(true)

  const [loadError, setLoadError] =
    useState<string>('')

  const [retryCount, setRetryCount] =
  useState<number>(0)


  // ========================================
  // 2. FORM AND EDITING STATES
  // ========================================

  const [apiName, setApiName] =
    useState<string>('')

  const [apiUrl, setApiUrl] =
    useState<string>('')

  const [editingId, setEditingId] =
    useState<string | null>(null)

  const [selectedApi, setSelectedApi] =
    useState<ApiMonitor | null>(null)


  // ========================================
  // 3. REQUEST LIFECYCLE MANAGEMENT
  // ========================================

  const [isSubmitting, setIsSubmitting] =
    useState<boolean>(false)

  const [isDeleting, setIsDeleting] =
    useState<boolean>(false)

  // Prevent duplicate POST and PUT requests
  const submissionLock = useRef(false)

  // Prevent duplicate DELETE requests
  const deletionLock = useRef(false)


  // ========================================
  // 4. VALIDATION ERROR STATES
  // ========================================

  const [nameError, setNameError] =
    useState<string>('')

  const [urlError, setUrlError] =
    useState<string>('')


  // ========================================
  // 5. RETRIEVE API MONITORS FROM BACKEND
  // ========================================

  useEffect(() => {

    let ignore = false

    async function loadMonitors() {

      setIsLoading(true)
      setLoadError('')

      try {

        // Prevent requests from inactive Effects
        if (ignore) return

        const data = await getMonitors()

        if (!ignore) {

          setApis(data)

        }

      } catch (error) {

        if (!ignore) {

          console.error(
            'Failed to load monitors:',
            error
          )

          setLoadError(
            'Unable to load API monitors.'
          )

          toast.error('Unable to load API monitors', {

            description:
              'Please check the backend connection.'

          })

        }

      } finally {

        if (!ignore) {

          setIsLoading(false)

        }

      }

    }

    loadMonitors()

    return () => {

      ignore = true

    }

}, [retryCount])

function retryLoad() {

  if (isLoading) return

  setIsLoading(true)
  setLoadError('')

  setRetryCount(previous => previous + 1)

}

  // ========================================
  // 6. DASHBOARD STATUS COUNTS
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
  // 7. CREATE AND UPDATE OPERATIONS
  // FASTAPI + MONGODB
  // ========================================

  async function addApi() {

    // Prevent conflicting or duplicate operations
    if (
      isLoading ||
      loadError ||
      submissionLock.current ||
      deletionLock.current ||
      selectedApi !== null
    ) {
      return
    }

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

      nameMessage =
        'Please enter a valid API name, not a URL'

    } else if (name.length < 3 || name.length > 100) {

      nameMessage =
        'API name must contain 3 to 100 characters'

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

        if (
          !['http:', 'https:'].includes(
            parsedUrl.protocol
          )
        ) {

          throw new Error('Invalid protocol')

        }

      } catch {

        urlMessage =
          'Please enter a valid HTTP or HTTPS URL'

      }

    }


    // Update validation errors
    setNameError(nameMessage)
    setUrlError(urlMessage)


    // Stop if validation fails
    if (nameMessage || urlMessage) {

      return

    }


    // Lock the submission
    submissionLock.current = true

    setIsSubmitting(true)


    try {

      // ========================================
      // UPDATE EXISTING API - PUT
      // ========================================

      if (editingId !== null) {

        const updatedApi = await updateMonitor(
          editingId,
          {
            name,
            url
          }
        )


        // Update existing React state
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

      } else {

        // ========================================
        // CREATE NEW API - POST
        // ========================================

        const newApi = await createMonitor({

          name,
          url

        })


        // Add backend response to React state
        setApis(previous => [

          ...previous,
          newApi

        ])


        // CREATE notification - Green
        toast.success('API registered successfully', {

          description:
            `${newApi.name} has been added to your workspace.`

        })

      }


      // Reset form only after successful operation
      cancelEdit()

    } catch (error) {

      console.error(
        'API submission failed:',
        error
      )

      toast.error(

        editingId !== null
          ? 'API update failed'
          : 'API registration failed',

        {

          description:
            'Unable to save the API. Please try again.'

        }

      )

    } finally {

      // Always release the submission lock
      submissionLock.current = false

      setIsSubmitting(false)

    }

  }


  // ========================================
  // 8. EDIT OPERATION
  // ========================================

  function editApi(api: ApiMonitor) {

    // Prevent editing during another operation
    if (
      isLoading ||
      loadError ||
      submissionLock.current ||
      deletionLock.current ||
      selectedApi !== null
    ) {

      return

    }


    // Populate existing API details
    setEditingId(api.id)

    setApiName(api.name)

    setApiUrl(api.url)


    // Clear previous validation errors
    setNameError('')

    setUrlError('')

  }


  // ========================================
  // 9. CANCEL EDIT AND RESET FORM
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
  // 10. DELETE OPERATION
  // FASTAPI + MONGODB
  // ========================================

  async function deleteApi(
    id: string
  ): Promise<boolean> {

    // Find the selected API
    const apiToDelete = apis.find(
      api => api.id === id
    )


    // Stop if API does not exist
    if (!apiToDelete) {

      return false

    }


    try {

      // Send DELETE request to backend
      await deleteMonitor(id)


      // Remove API only after backend success
      setApis(previous =>
        previous.filter(
          api => api.id !== id
        )
      )


      // Reset form if deleted API is being edited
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

      console.error(
        'Failed to delete API:',
        error
      )

      toast.error('API deletion failed', {

        description:
          'Unable to delete the API. Please try again.'

      })

      return false

    }

  }


  // ========================================
  // 11. DELETE CONFIRMATION MODAL
  // ========================================

  function requestDelete(id: string) {

    // Prevent conflicting operations
    if (
      isLoading ||
      loadError ||
      submissionLock.current ||
      deletionLock.current ||
      selectedApi !== null
    ) {

      return

    }


    const api = apis.find(
      api => api.id === id
    )


    if (api) {

      setSelectedApi(api)

    }

  }


  // ----------------------------------------
  // Cancel deletion
  // ----------------------------------------

  function cancelDelete() {

    // Prevent modal dismissal during deletion
    if (deletionLock.current) {

      return

    }

    setSelectedApi(null)

  }


  // ----------------------------------------
  // Confirm deletion
  // ----------------------------------------

  async function confirmDelete() {

    // Prevent duplicate DELETE requests
    if (
      !selectedApi ||
      deletionLock.current ||
      submissionLock.current
    ) {

      return

    }


    // Lock deletion
    deletionLock.current = true

    setIsDeleting(true)


    try {

      const isDeleted = await deleteApi(
        selectedApi.id
      )


      // Close modal only after successful deletion
      if (isDeleted) {

        setSelectedApi(null)

      }

    } finally {

      // Always release deletion lock
      deletionLock.current = false

      setIsDeleting(false)

    }

  }


  // ========================================
  // 12. USER INTERFACE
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

              <p>
                Intelligent API Monitoring Platform
              </p>

              <p>
                Monitor. Detect. Diagnose.
              </p>

            </div>


            {/* ========================================
                DASHBOARD STATUS CARDS
            ======================================== */}

            <div className="status-grid">

              <StatusCard

                title="Total APIs"

                value={totalApis}

                isLoading={isLoading}

                hasError={Boolean(loadError)}

              />


              <StatusCard

                title="Online APIs"

                value={onlineApis}

                isLoading={isLoading}

                hasError={Boolean(loadError)}

              />


              <StatusCard

                title="Offline APIs"

                value={offlineApis}

                isLoading={isLoading}

                hasError={Boolean(loadError)}

              />


              <StatusCard

                title="Pending APIs"

                value={pendingApis}

                isLoading={isLoading}

                hasError={Boolean(loadError)}

              />

            </div>


            {/* ========================================
                API REGISTRATION AND EDITING FORM
            ======================================== */}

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

              isSubmitting={isSubmitting}

              isDisabled={
                isLoading ||
                Boolean(loadError) ||
                isDeleting ||
                selectedApi !== null
              }

            />


            {/* ========================================
                REGISTERED API LISTING
            ======================================== */}

            <section aria-busy={isLoading}>

  {isLoading ? (

    <LoadingSkeleton />

  ) : loadError ? (

    <ErrorState
      title="Unable to load API monitors"
      message="Could not retrieve your API monitors. Please check the backend connection and try again."
      onRetry={retryLoad}
    />

  ) : (

    <ApiList
      apis={apis}
      editApi={editApi}
      deleteApi={requestDelete}
    />

  )}

</section>

          </div>

        </main>

      </div>


      {/* ========================================
          DELETE CONFIRMATION MODAL
      ======================================== */}

      {selectedApi && (

        <DeleteConfirmationModal

          api={selectedApi}

          onConfirm={confirmDelete}

          onCancel={cancelDelete}

          isDeleting={isDeleting}

        />

      )}

    </>

  )

}

export default App
