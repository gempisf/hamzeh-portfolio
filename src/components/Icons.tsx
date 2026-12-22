type Direction = 'down' | 'up' | 'right' | 'left' | 'out'

const rotation: Record<Direction, number> = { down: 90, up: -90, left: 180, right: 0, out: -45 }

export function Arrow({ direction }: { direction: Direction }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      className="arrow"
    >
      <path
        transform={`rotate(${rotation[direction]} 10 10)`}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 10h14m-6-6 6 6-6 6"
      />
    </svg>
  )
}

export function Download() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 2v11m-4.5-4.5L10 13l4.5-4.5M3 13v4h14v-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
