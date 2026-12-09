// A round avatar with the person's initials, colored from their username so it's the same everywhere.
import { colorFor } from './circleColor'

const Avatar = ({ name = '?', size = 36 }) => (
  <span
    className="avatar"
    style={{ width: size, height: size, fontSize: Math.round(size * 0.4), background: colorFor(name) }}
    aria-hidden="true"
  >
    {name.slice(0, 2).toUpperCase()}
  </span>
)

export default Avatar
