export function Paragraphs({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <div className="prose">
      {text
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map((block, i) => (
          <p key={i} className="prewrap">{block}</p>
        ))}
    </div>
  );
}

export function lines(text?: string) {
  return (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
}
