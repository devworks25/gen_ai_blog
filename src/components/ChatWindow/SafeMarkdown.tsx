import Markdown from 'react-markdown';

/**
 * Markdown without pictures. The browser would load a picture at once, and its address could
 * carry private text from the chat to another website. The address is shown as text instead.
 */
export function SafeMarkdown({ children }: { children: string }) {
  return (
    <Markdown components={{ img: ({ src, alt }) => <span>{`[Image: ${alt} ${src}]`}</span> }}>
      {children}
    </Markdown>
  );
}
