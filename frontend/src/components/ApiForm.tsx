
import './Submission.css'
// ========================================
// 1. DEFINE COMPONENT PROPS
// ========================================

interface ApiFormProps {

  apiName: string
  apiUrl: string

  editingId: string | null

  nameError: string
  urlError: string

  setApiName: (value: string) => void
  setApiUrl: (value: string) => void

  addApi: () => void
  cancelEdit: () => void

  isSubmitting: boolean
  isDisabled: boolean

}


// ========================================
// 2. API FORM COMPONENT
// ========================================

function ApiForm({

  apiName,
  apiUrl,
  editingId,
  nameError,
  urlError,
  setApiName,
  setApiUrl,
  addApi,
  cancelEdit,
  isSubmitting,
  isDisabled

}: ApiFormProps) {


  // Determine current form mode
  const isEditing = editingId !== null


  // Disable form during loading or submission
  const formDisabled = isSubmitting || isDisabled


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

        aria-busy={isSubmitting}

        onSubmit={event => {

          event.preventDefault()

          // Prevent submission when form is disabled
          if (formDisabled) return

          addApi()

        }}

      >

        <div className="form-grid">


          {/* ========================================
              API NAME FIELD
          ======================================== */}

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

              disabled={formDisabled}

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


          {/* ========================================
              API URL FIELD
          ======================================== */}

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

              disabled={formDisabled}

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


        {/* ========================================
            FORM FOOTER
        ======================================== */}

        <div className="form-actions">

          <span className="required-note">

            * Required fields

          </span>


          {/* Cancel Edit button */}

          {isEditing && (

            <button

              type="button"

              disabled={formDisabled}

              onClick={cancelEdit}

            >

              Cancel Edit

            </button>

          )}


          {/* Primary action button */}

          <button

            type="submit"

            disabled={formDisabled}

            aria-busy={isSubmitting}

          >

            {/* Loading spinner */}

            {isSubmitting && (

              <span

                className="button-spinner"

                aria-hidden="true"

              />

            )}


            {/* Dynamic button text */}

            {isSubmitting

              ? isEditing
                ? 'Updating...'
                : 'Registering...'

              : isEditing
                ? 'Update API'
                : '+ Register API'

            }

          </button>

        </div>

      </form>

    </div>

  )

}

export default ApiForm
