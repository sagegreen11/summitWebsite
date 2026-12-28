const BULLET = /^[-•*]\s+/;

function ListItem({ text }: { text: string }) {
  const split = text.indexOf(": ");
  if (split > 0 && split < 40) {
    return (
      <li>
        <strong>{text.slice(0, split)}</strong>: {text.slice(split + 2)}
      </li>
    );
  }
  return <li>{text}</li>;
}

export function Paragraphs({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <div className="prose">
      {text
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map((block, i) => {
          const rows = lines(block);
          const start = rows.findIndex((r) => BULLET.test(r));
          if (start >= 0 && rows.slice(start).every((r) => BULLET.test(r))) {
            return (
              <div key={i}>
                {start > 0 ? <p className="prewrap">{rows.slice(0, start).join("\n")}</p> : null}
                <ul className="plain-list">
                  {rows.slice(start).map((r, j) => <ListItem key={j} text={r.replace(BULLET, "")} />)}
                </ul>
              </div>
            );
          }
          return <p key={i} className="prewrap">{block}</p>;
        })}
    </div>
  );
}

export function lines(text?: string) {
  return (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
}
