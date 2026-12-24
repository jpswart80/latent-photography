const LIGHT = [['24%', '28%'], ['72%', '38%'], ['46%', '74%'], ['82%', '16%']]

export default function Photo({ photo, natural = false, style, ...rest }) {
  if (photo.src) {
    return <img className="photo" src={photo.src} alt={photo.alt} draggable="false" decoding="async" style={{ ...(natural ? null : { aspectRatio: photo.ratio }), ...style }} {...rest} />
  }
  const [dark, mid, light] = photo.colors
  const [x, y] = LIGHT[photo.index % 4]
  return (
    <div
      className="photo"
      role="img"
      aria-label={`Placeholder for ${photo.alt}`}
      style={{
        aspectRatio: photo.ratio,
        background: `radial-gradient(circle at ${x} ${y}, ${light} 0%, transparent 42%), radial-gradient(ellipse at ${y} ${x}, ${mid} 10%, transparent 75%), linear-gradient(${130 + photo.index * 55}deg, ${mid}, ${dark} 70%)`,
        ...style,
      }}
      {...rest}
    />
  )
}
