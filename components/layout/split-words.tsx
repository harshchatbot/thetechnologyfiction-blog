/** Renders a heading's words in overflow masks so they can rise into view. */
export function SplitWords({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((word, i) => (
        <span key={i}>
          <span className="sw"><span>{word}</span></span>{" "}
        </span>
      ))}
    </span>
  );
}
