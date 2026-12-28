export function Paragraphs({ text }: { text: string }) {
  return (
    <div className="prose">
      {text
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map((block) => (
          <p key={block.slice(0, 48)}>{block}</p>
        ))}
    </div>
  );
}
