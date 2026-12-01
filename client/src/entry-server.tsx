/* Build-time render of the home page (see prerenderHome in vite.config.ts).
   Search engines, link previews and AI crawlers that don't run JavaScript
   get the real content in index.html instead of an empty page. */
import { prerenderToNodeStream } from "react-dom/static";
import { Router } from "wouter";
import App from "./App";

export async function render(path: string): Promise<string> {
  const { prelude } = await prerenderToNodeStream(
    <Router ssrPath={path}>
      <App />
    </Router>,
  );
  const chunks: Buffer[] = [];
  for await (const chunk of prelude) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}
