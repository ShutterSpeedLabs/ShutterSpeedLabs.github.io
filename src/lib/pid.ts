export interface Gains {
  kp: number
  ki: number
  kd: number
  /** Extra load from LOAD_AT on, as a part of the target. */
  load: number
}

export const SECONDS = 10
export const LOAD_AT = 5
const STEP = 0.002
const KEEP = 5

export interface Run {
  /** Speed as a part of the target, one value every STEP × KEEP seconds. */
  speed: number[]
  overshoot: number
  /** Seconds until it stays within 2% of the target, or null. Only the time before the load counts. */
  settling: number | null
  /** Distance from the target just before the load comes, in percent. */
  error: number
  stable: boolean
}

/**
 * A motor with G(s) = 1 / ((2s + 1)(0.5s + 1)), told to go from 0 to 1.
 * Written as speed'' = u − load − 2.5 speed' − speed, with u from the PID controller.
 * The D part acts on the measured speed, as real controllers do, so the first moment has no spike.
 */
export function simulate({ kp, ki, kd, load }: Gains): Run {
  let [y, v, sum] = [0, 0, 0]
  const speed = [0]
  const steps = SECONDS / STEP
  for (let i = 1; i <= steps; i++) {
    const time = i * STEP
    const error = 1 - y
    sum += error * STEP
    const u = kp * error + ki * sum - kd * v
    v += (u - (time > LOAD_AT ? load : 0) - 2.5 * v - y) * STEP
    y += v * STEP
    // An unstable loop would grow without end.
    y = Math.max(-5, Math.min(5, y))
    v = Math.max(-50, Math.min(50, v))
    if (i % KEEP === 0) speed.push(y)
  }
  const quiet = speed.slice(0, Math.round(LOAD_AT / (STEP * KEEP)) + 1)
  let last = -1
  quiet.forEach((value, i) => {
    if (Math.abs(value - 1) > 0.02) last = i
  })
  return {
    speed,
    overshoot: Math.max(0, (Math.max(...quiet) - 1) * 100),
    settling: last === quiet.length - 1 ? null : (last + 1) * STEP * KEEP,
    error: Math.abs(1 - quiet[quiet.length - 1]) * 100,
    // Routh's rule for s³ + (2.5 + kd)s² + (1 + kp)s + ki.
    stable: (2.5 + kd) * (1 + kp) > ki,
  }
}
