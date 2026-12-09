// The CampusCircle mark: the logo's "C" around a dot, drawn in the brand blue.
const BrandMark = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="14" fill="#0988d0" />
    <path d="M44.5 21.5a16 16 0 1 0 0 21" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    <circle cx="32" cy="32" r="5" fill="#fff" />
  </svg>
)

export default BrandMark
