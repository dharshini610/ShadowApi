import './LoadingSkeleton.css'

function LoadingSkeleton() {

  return (

    <section
      className="monitor-skeleton"
      role="status"
      aria-label="Loading API monitors"
    >

      <div className="skeleton-header">

        <h2>Registered APIs</h2>

        <p>Loading your API monitors...</p>

      </div>

      <div className="skeleton-body" aria-hidden="true">

        {Array.from({ length: 3 }, (_, index) => (

          <div className="skeleton-row" key={index}>

            <div className="skeleton-details">

              <div className="skeleton skeleton-name" />

              <div className="skeleton skeleton-url" />

            </div>

            <div className="skeleton skeleton-status" />

            <div className="skeleton skeleton-latency" />

            <div className="skeleton skeleton-date" />

            <div className="skeleton-actions">

              <div className="skeleton skeleton-button" />

              <div className="skeleton skeleton-button" />

            </div>

          </div>

        ))}

      </div>

    </section>

  )

}

export default LoadingSkeleton