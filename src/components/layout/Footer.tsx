import { Link } from "react-router-dom";

const LINK_CLASS = "hover:text-zinc-600 dark:hover:text-white/60 underline transition-colors";

export function Footer() {
  return (
    <p className="text-zinc-400 dark:text-white/30 text-xs text-center pb-6">
      Maintained by{" "}
      <a href="https://github.com/anish-sahoo" className={LINK_CLASS}>
        Anish Sahoo
      </a>
      {" · "}
      <Link to="/mcp-guide" className={LINK_CLASS}>
        Use with an AI assistant (MCP)
      </Link>
    </p>
  );
}
