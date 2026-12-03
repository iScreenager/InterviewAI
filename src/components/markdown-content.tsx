import { ReactNode } from "react";

type MarkdownBlock =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "ordered-list"; items: string[] }
  | { type: "unordered-list"; items: string[] }
  | { type: "code"; language: string; text: string };

const isBlockStart = (line: string) =>
  /^#{1,4}\s/.test(line) ||
  /^```/.test(line) ||
  /^\s*\d+\.\s/.test(line) ||
  /^\s*[-*]\s/.test(line);

const parseMarkdown = (content: string): MarkdownBlock[] => {
  const lines = content.replace(/\r/g, "").split("\n");
  const blocks: MarkdownBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) {
      index += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const language = line.slice(3).trim();
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith("```")) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      blocks.push({ type: "code", language, text: codeLines.join("\n") });
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1].length, text: heading[2] });
      index += 1;
      continue;
    }

    const listType = /^\d+\.\s/.test(line)
      ? "ordered-list"
      : /^[-*]\s/.test(line)
        ? "unordered-list"
        : null;
    if (listType) {
      const items: string[] = [];
      const pattern = listType === "ordered-list" ? /^\d+\.\s+/ : /^[-*]\s+/;
      while (index < lines.length && pattern.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(pattern, ""));
        index += 1;
      }
      blocks.push({ type: listType, items });
      continue;
    }

    const paragraphLines = [line];
    index += 1;
    while (
      index < lines.length &&
      lines[index].trim() &&
      !isBlockStart(lines[index].trim())
    ) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }
    blocks.push({ type: "paragraph", text: paragraphLines.join(" ") });
  }

  return blocks;
};

const renderInline = (text: string): ReactNode[] =>
  text.split(/(\*\*.+?\*\*|`[^`]+`|\*[^*]+\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index} className="rounded bg-gray-100 px-1 py-0.5 font-mono text-[0.9em] text-gray-800">{part.slice(1, -1)}</code>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return part;
  });

interface MarkdownContentProps {
  content: string;
}

export const MarkdownContent = ({ content }: MarkdownContentProps) => (
  <div className="space-y-4 text-sm leading-7 text-gray-700">
    {parseMarkdown(content).map((block, index) => {
      if (block.type === "heading") {
        const HeadingTag = block.level <= 2 ? "h3" : "h4";
        return (
          <HeadingTag key={index} className="font-semibold leading-snug text-gray-900">
            {renderInline(block.text)}
          </HeadingTag>
        );
      }
      if (block.type === "paragraph") {
        return <p key={index}>{renderInline(block.text)}</p>;
      }
      if (block.type === "ordered-list" || block.type === "unordered-list") {
        const ListTag = block.type === "ordered-list" ? "ol" : "ul";
        return (
          <ListTag
            key={index}
            className={`space-y-2 pl-6 ${block.type === "ordered-list" ? "list-decimal" : "list-disc"}`}
          >
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex} className="pl-1">
                {renderInline(item)}
              </li>
            ))}
          </ListTag>
        );
      }

      return (
        <div key={index} className="overflow-hidden rounded-lg border border-slate-700 bg-slate-900 text-slate-100">
          {block.language && (
            <div className="border-b border-slate-700 px-4 py-2 text-xs text-slate-400">
              {block.language}
            </div>
          )}
          <pre className="overflow-x-auto p-4 text-xs leading-6 sm:text-sm">
            <code>{block.text}</code>
          </pre>
        </div>
      );
    })}
  </div>
);
