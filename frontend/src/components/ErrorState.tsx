import './ErrorState.css'

interface ErrorStateProps {
  title: string
  message: string
  onRetry: () => void
}

function ErrorState({
  title,
  message,
  onRetry
}: ErrorStateProps) {

  return (

    <section className="error-state">

      <div
        className="error-state-icon"
        aria-hidden="true"
      >
        !
      </div>

      <h2>{title}</h2>

      <p role="alert">{message}</p>

      <button
        type="button"
        className="retry-btn"
        onClick={onRetry}
      >
        Retry
      </button>

    </section>

  )

}

export default ErrorState