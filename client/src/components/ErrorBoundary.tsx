import { Component, type ErrorInfo, type ReactNode } from "react";
import { profile } from "@/data/homeData";
import { track } from "@/lib/analytics";
import { isReloadingForUpdate } from "@/lib/staleChunks";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/* Last-resort screen when the page fails to render. Visitors get a plain
   message and a way out; the stack trace only shows in local development. */
class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    if (isReloadingForUpdate()) return;
    track("js_error", {
      message: (error?.message || String(error)).slice(0, 150),
      file: "render",
      page_path: window.location.pathname + window.location.hash,
    });
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    // A newer version is loading; render nothing instead of flashing the error screen.
    if (isReloadingForUpdate()) return null;

    return (
      <main className="min-h-screen w-full max-w-4xl mx-auto px-6 flex flex-col justify-center pb-16">
        <h1 className="text-[clamp(2rem,5vw,3rem)] font-semibold tracking-[-0.04em] leading-[1.15]">
          This page didn't load properly.
        </h1>
        <p className="mt-4 text-[1.05rem] text-subtle max-w-md">
          Reload to try again. If it keeps happening, email me at{" "}
          <a href={`mailto:${profile.email}`} className="link">{profile.email}</a>.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-8 w-fit bg-foreground text-background rounded-full px-8 min-h-12 text-[0.95rem] font-medium hover:bg-foreground/85 transition-colors"
        >
          Reload page
        </button>
        {import.meta.env.DEV && (
          <pre className="mt-10 p-4 rounded-xl bg-muted text-sm text-muted-foreground whitespace-pre-wrap overflow-auto">
            {error.stack}
          </pre>
        )}
      </main>
    );
  }
}

export default ErrorBoundary;
