/** Heading text with its last word set in the italic serif accent. */
export function Title({text}: {text: string}) {
  const i = text.lastIndexOf(' ');
  return (
    <>
      {text.slice(0, i + 1)}
      <span className="serif-word text-accent normal-case">{text.slice(i + 1)}</span>
    </>
  );
}
