
import { useEffect, useRef } from 'react'
import type { ApiMonitor } from '../types/api'

import './DeleteConfirmationModal.css'
import './Submission.css'


// ========================================
// 1. COMPONENT PROPS
// ========================================

interface DeleteConfirmationModalProps {

  api: ApiMonitor

  onConfirm: () => void

  onCancel: () => void

  isDeleting: boolean

}


// ========================================
// 2. DELETE CONFIRMATION MODAL
// ========================================

function DeleteConfirmationModal({

  api,
  onConfirm,
  onCancel,
  isDeleting

}: DeleteConfirmationModalProps) {


  // ========================================
  // 3. DOM REFERENCES
  // ========================================

  const dialogRef =
    useRef<HTMLDialogElement>(null)

  const cancelButtonRef =
    useRef<HTMLButtonElement>(null)


  // ========================================
  // 4. MODAL LIFECYCLE
  // ========================================

  useEffect(() => {

    const dialog = dialogRef.current

    if (!dialog) return


    // Open native dialog
    if (!dialog.open) {

      dialog.showModal()

    }


    // Focus Cancel to prevent accidental deletion
    cancelButtonRef.current?.focus()


    // Cleanup when component unmounts
    return () => {

      if (dialog.open) {

        dialog.close()

      }

    }

  }, [])


  // ========================================
  // 5. SAFE MODAL CANCELLATION
  // ========================================

  function handleCancel() {

    // Prevent dismissal during deletion
    if (isDeleting) return

    onCancel()

  }


  // ========================================
  // 6. SAFE DELETE CONFIRMATION
  // ========================================

  function handleConfirm() {

    // Prevent repeated confirmation
    if (isDeleting) return

    onConfirm()

  }


  // ========================================
  // 7. USER INTERFACE
  // ========================================

  return (

    <dialog

      ref={dialogRef}

      className="delete-modal"

      aria-labelledby="delete-modal-title"

      aria-describedby="delete-modal-description"

      aria-busy={isDeleting}

      onCancel={event => {

        event.preventDefault()

        handleCancel()

      }}

    >


      {/* ========================================
          MODAL HEADER
      ======================================== */}

      <div className="delete-modal-header">

        <div

          className="delete-modal-icon"

          aria-hidden="true"

        >

          !

        </div>


        {/* Close button */}

        <button

          type="button"

          className="delete-modal-close"

          aria-label="Close confirmation"

          disabled={isDeleting}

          onClick={handleCancel}

        >

          ×

        </button>

      </div>


      {/* ========================================
          MODAL TITLE AND DESCRIPTION
      ======================================== */}

      <h2 id="delete-modal-title">

        Delete API monitor?

      </h2>


      <p id="delete-modal-description">

        Are you sure you want to remove this API
        from your workspace?

      </p>


      {/* ========================================
          SELECTED API DETAILS
      ======================================== */}

      <div className="delete-modal-api">

        <h3>{api.name}</h3>

        <p>{api.url}</p>

      </div>


      {/* ========================================
          WARNING MESSAGE
      ======================================== */}

      <div className="delete-modal-warning">

        This action cannot be undone.

      </div>


      {/* ========================================
          ACTION BUTTONS
      ======================================== */}

      <div className="delete-modal-actions">


        {/* Cancel button */}

        <button

          ref={cancelButtonRef}

          type="button"

          disabled={isDeleting}

          className="modal-cancel-btn"

          onClick={handleCancel}

        >

          Cancel

        </button>


        {/* Delete confirmation button */}

        <button

          type="button"

          disabled={isDeleting}

          className="modal-delete-btn"

          aria-busy={isDeleting}

          onClick={handleConfirm}

        >


          {/* Loading spinner */}

          {isDeleting && (

            <span

              className="button-spinner"

              aria-hidden="true"

            />

          )}


          {/* Dynamic button text */}

          {isDeleting

            ? 'Deleting...'

            : 'Delete API'

          }

        </button>

      </div>

    </dialog>

  )

}

export default DeleteConfirmationModal
