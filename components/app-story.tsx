type StoryBlock = { title: string; text: string };
type StoryBlocks = Readonly<Record<string, StoryBlock>>;

export function StoryPassage({ block }: { block: StoryBlock }) {
  return <div className="story-passage"><h3>{block.title}</h3><p>{block.text}</p></div>;
}

export function StoryDetails({ blocks }: { blocks: StoryBlocks }) {
  const entries = Object.entries(blocks);
  if (!entries.length) return null;
  return (
    <div className="story-details">
      {entries.map(([id, block]) => (
        <details key={id}>
          <summary>{block.title}<span aria-hidden="true">+</span></summary>
          <p>{block.text}</p>
        </details>
      ))}
    </div>
  );
}

export function AppStory({ label, id, main, supporting = {}, more = {} }: {
  label: string;
  id: string;
  main: StoryBlock;
  supporting?: StoryBlocks;
  more?: StoryBlocks;
}) {
  return (
    <section className="story-copy" aria-labelledby={`story-${id}`}>
      <p className="eyebrow">{label}</p>
      <h2 id={`story-${id}`}>{main.title}</h2>
      <p className="story-lead">{main.text}</p>
      {Object.entries(supporting).map(([key, block]) => <StoryPassage key={key} block={block} />)}
      <StoryDetails blocks={more} />
    </section>
  );
}
