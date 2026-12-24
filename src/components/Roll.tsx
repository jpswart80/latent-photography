// The hover "roll": the label slides up and is replaced by a copy of itself.
// `letters` staggers each letter, as the menu button does.
export function Roll({ children, letters = false }: { children: string; letters?: boolean }) {
  if (!letters) {
    return (
      <span className="roll">
        <span className="rl">{children}</span>
      </span>
    )
  }
  return (
    <span className="roll" aria-hidden="true">
      {[...children].map((t, i) => (
        <span key={i} className="rl" style={{ transitionDelay: `${i * 0.035}s` }}>
          {t}
        </span>
      ))}
    </span>
  )
}
