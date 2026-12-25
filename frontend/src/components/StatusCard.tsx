interface StatusCardProps {
  title: string
  value: number
}

function StatusCard(props: StatusCardProps) {
  return (
    <div>
      <h2>{props.title}</h2>
      <p>{props.value}</p>
    </div>
  )
}

export default StatusCard