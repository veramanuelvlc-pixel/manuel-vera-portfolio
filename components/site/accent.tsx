/** Sets the last word of a heading in the serif italic accent. */
export function Accent({ children }: { children: string }) {
  const at = children.lastIndexOf(" ")
  if (at === -1) return children
  return (
    <>
      {children.slice(0, at + 1)}
      <em className="mv-accent">{children.slice(at + 1)}</em>
    </>
  )
}
