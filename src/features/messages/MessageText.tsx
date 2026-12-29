const LINK = /(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]}'])/g

/** Message text with web addresses turned into links. */
export function MessageText({ children }: { children: string }) {
  return (
    <p className="inline break-words whitespace-pre-wrap">
      {children.split(LINK).map((part, i) =>
        // split() with a group puts the matches at the odd positions.
        i % 2 ? (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2"
          >
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </p>
  )
}
