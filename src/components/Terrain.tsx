import { profile } from '../content/profile.ts'
import { ridge, summit } from '../content/ridge.ts'

export function Terrain({ base }: { base: string }) {
  return (
    <figure className="location">
      <div className="terrain-frame" aria-hidden="true">
        <div className="terrain">
          <img
            className="contours"
            src={base + 'art/damascus.svg'}
            width="640"
            height="500"
            alt=""
            draggable="false"
          />
          <img
            className="relief"
            src={base + 'art/qasioun.webp'}
            width="1280"
            height="840"
            alt=""
            draggable="false"
          />
          <div className="slice">
            <img
              src={base + 'art/binary.webp'}
              width="1280"
              height="840"
              alt=""
              draggable="false"
              fetchPriority="low"
            />
          </div>
          <div
            className="probe"
            style={{
              transform: `translate(${(summit / (ridge.length - 1)) * 100}%, ${(ridge[summit][0] / 420) * 100}%)`,
            }}
          >
            <span className="altitude">{ridge[summit][1].toLocaleString('en-US')} m</span>
          </div>
        </div>
      </div>
      <figcaption>
        <span>{profile.location}</span>
        <small>{profile.coordinates}</small>
      </figcaption>
    </figure>
  )
}
