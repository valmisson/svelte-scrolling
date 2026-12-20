import type { Coord, GlobalOptions } from '#types/options'
import smoothScroll from './smoothScroll.js'

const scrolling = async (
  coord: Coord,
  options: GlobalOptions
): Promise<boolean> => {
  const { duration, easing, offset } = options

  const startY = window.pageYOffset
  const startX = window.pageXOffset
  const endX = coord.x + offset
  const endY = coord.y + offset

  return smoothScroll(
    {
      start: {
        x: startX,
        y: startY
      },
      end: {
        x: endX,
        y: endY
      },
      duration,
      easing
    },
    (coord: Coord) => {
      window.scroll(coord.x, coord.y)
    }
  )
}

export default scrolling
