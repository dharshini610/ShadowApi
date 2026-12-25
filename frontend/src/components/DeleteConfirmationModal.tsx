
import { useEffect, useRef } from 'react'
import type { ApiMonitor } from '../types/api'
import './DeleteConfirmationModal.css'

interface DeleteConfirmationModalProps {
  api: ApiMonitor
  onConfirm: () => void
  onCancel: () => void
}

function DeleteConfirmationModal({
  api,
  onConfirm,
  onCancel
}: DeleteConfirmationModalProps) {

  // Reference to the native dialog element
  const dialogRef = useRef<HTMLDialogElement>(null)

  const cancelButtonRef = useRef<HTMLButtonElement>(null)

  // Open the modal when the component mounts
  useEffect(() => {

    const dialog = dialogRef.current

    if (!dialog) return

    if (!dialog.open) {
      dialog.showModal()
    }

    // Focus Cancel to prevent accidental deletion
    cancelButtonRef.current?.focus()

    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }

  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="delete-modal"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-description"
      onCancel={event => {
        event.preventDefault()
        onCancel()
      }}
    >

      {/* Modal header */}
      <div className="delete-modal-header">

        <div className="delete-modal-icon" aria-hidden="true">
          !
        </div>

        <button
          type="button"
          className="delete-modal-close"
          aria-label="Close confirmation"
          onClick={onCancel}
        >
          ×
        </button>

      </div>

      {/* Modal title */}
      <h2 id="delete-modal-title">
        Delete API monitor?
      </h2>

      <p id="delete-modal-description">
        Are you sure you want to remove this API
        from your workspace?
      </p>

      {/* Selected API details */}
      <div className="delete-modal-api">

        <h3>{api.name}</h3>

        <p>{api.url}</p>

      </div>

      {/* Warning message */}
      <div className="delete-modal-warning">
        This action cannot be undone.
      </div>

      {/* Action buttons */}
      <div className="delete-modal-actions">

        <button
          ref={cancelButtonRef}
          type="button"
          className="modal-cancel-btn"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button
          type="button"
          className="modal-delete-btn"
          onClick={onConfirm}
        >
          Delete API
        </button>

      </div>

    </dialog>
  )
}

export default DeleteConfirmationModal
