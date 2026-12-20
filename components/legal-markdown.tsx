import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function LegalMarkdown({ title, markdown }: { title: string; markdown: string }) {
  return (
    <Markdown skipHtml disallowedElements={["img"]} remarkPlugins={[remarkGfm]} components={{
      table: ({ children }) => (
        <div className="legal-table-scroll" role="region" aria-label={title} tabIndex={0}>
          <table>{children}</table>
        </div>
      ),
    }}>{markdown}</Markdown>
  );
}
