import './StatusCard.css'

interface StatusCardProps {
  title: string
  value: number
  isLoading?: boolean
  hasError?: boolean
}

function StatusCard({
  title,
  value,
  isLoading = false,
  hasError = false
}: StatusCardProps) {

  return (

    <div
      className="status-card"
      aria-busy={isLoading}
    >

      <h3>{title}</h3>

      {isLoading ? (

        <div
          className="status-card-skeleton"
          role="status"
          aria-label={`Loading ${title}`}
        />

      ) : hasError ? (

        <p aria-label="Data unavailable">—</p>

      ) : (

        <p>{value}</p>

      )}

    </div>

  )

}

export default StatusCard