// 1. Define component props
interface ApiFormProps {
  apiName: string
  apiUrl: string
  editingId: number | null
  nameError: string
  urlError: string
  setApiName: (value: string) => void
  setApiUrl: (value: string) => void
  addApi: () => void
  cancelEdit: () => void
}

// 2. API Form component
function ApiForm({
  apiName,
  apiUrl,
  editingId,
  nameError,
  urlError,
  setApiName,
  setApiUrl,
  addApi,
  cancelEdit
}: ApiFormProps) {

  const isEditing = editingId !== null

  return (
    <div className="api-form">

      {/* Form heading */}
      <h2>
        {isEditing ? 'Edit API' : 'Register API'}
      </h2>

      {/* Form description */}
      <p className="form-description">
        {isEditing
          ? 'Update your API endpoint configuration.'
          : 'Add an API endpoint to your monitoring workspace.'}
      </p>

      {/* API registration form */}
      <form
        noValidate
        onSubmit={event => {
          event.preventDefault()
          addApi()
        }}
      >

        <div className="form-grid">

          {/* API Name field */}
          <div className="form-group">

            <label htmlFor="apiName">
              API Name
              <span
                className="required-mark"
                aria-hidden="true"
              >
                *
              </span>
            </label>

            <input
              id="apiName"
              name="apiName"
              type="text"
              placeholder="e.g. Payment API"
              value={apiName}
              required
              autoComplete="off"
              className={nameError ? 'input-error' : ''}
              aria-invalid={Boolean(nameError)}
              aria-describedby={
                nameError ? 'name-error' : undefined
              }
              onChange={event =>
                setApiName(event.target.value)
              }
            />

            {/* API Name validation message */}
            {nameError && (
              <p
                id="name-error"
                className="error-message"
                role="alert"
              >
                {nameError}
              </p>
            )}

          </div>

          {/* API URL field */}
          <div className="form-group">

            <label htmlFor="apiUrl">
              API URL
              <span
                className="required-mark"
                aria-hidden="true"
              >
                *
              </span>
            </label>

            <input
              id="apiUrl"
              name="apiUrl"
              type="url"
              placeholder="https://api.example.com"
              value={apiUrl}
              required
              autoComplete="off"
              className={urlError ? 'input-error' : ''}
              aria-invalid={Boolean(urlError)}
              aria-describedby={
                urlError ? 'url-error' : undefined
              }
              onChange={event =>
                setApiUrl(event.target.value)
              }
            />

            {/* API URL validation message */}
            {urlError && (
              <p
                id="url-error"
                className="error-message"
                role="alert"
              >
                {urlError}
              </p>
            )}

          </div>

        </div>

        {/* Form footer */}
        <div className="form-actions">

          <span className="required-note">
            * Required fields
          </span>

          {/* Cancel button */}
          {isEditing && (
            <button
              type="button"
              onClick={cancelEdit}
            >
              Cancel Edit
            </button>
          )}

          {/* Primary action button */}
          <button type="submit">
            {isEditing
              ? 'Update API'
              : '+ Register API'}
          </button>

        </div>

      </form>

    </div>
  )
}

export default ApiForm