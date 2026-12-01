import { useState, type ReactNode } from "react";
import { Footer } from "../components/layout/Footer";
import { Header } from "../components/layout/Header";
import { CodeBlock } from "../components/ui/CodeBlock";
import { Section } from "../components/ui/Section";
import { useTheme, type ThemeName } from "../hooks/useTheme";

const BODY_CLASS = "px-5 pb-5 space-y-3 text-sm leading-relaxed text-zinc-700 dark:text-white/80";

const CODE_CLASS =
  "font-mono text-[12px] px-1 py-0.5 rounded bg-black/5 dark:bg-white/10 text-zinc-900 dark:text-white";

const STRONG_CLASS = "font-semibold text-zinc-900 dark:text-white";

const NOTE_CLASS =
  "rounded-xl px-4 py-3 bg-amber-500/10 text-amber-900 dark:text-amber-100 text-[13px] leading-relaxed";

const TAB_ON = "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900";

const TAB_OFF =
  "text-zinc-600 hover:text-zinc-900 hover:bg-black/5 dark:text-white/70 dark:hover:text-white dark:hover:bg-white/10";

const EXAMPLE_PROMPT =
  "Use Bill Splitter to split this receipt between Maya, Jon and Priya. Jon had the steak, Maya and Priya shared the pasta, and the wine was for everyone. Maya paid. Send me the link.";

const FIELDS = [
  ["title", 'Bill name. Defaults to "Bill".'],
  ["people", "Everyone on the bill, as { name }. Names must be unique."],
  ["receipts", "One or more receipts, each with a name, paidBy and items."],
  ["receipts[].paidBy", "Name of the person who paid. Optional."],
  ["items[].costCents", "Total for the line in integer cents (unit price × quantity)."],
  ["items[].quantity", "Whole number, 1 or more."],
  ["items[].personNames", "Who shares this item, by name."],
  ["taxPercent, tipPercent", "Percent of the item subtotal, e.g. 8.875 or 20."],
  [
    "taxCents, tipCents",
    "Amount in cents, e.g. 712 for $7.12. Use one of percent or cents, not both.",
  ],
  ["taxMode, tipMode", '"proportional" or "even". Tax defaults to proportional, tip to even.'],
];

const EXAMPLE_INPUT = `{
  "title": "Friday dinner",
  "people": [{ "name": "Maya" }, { "name": "Jon" }],
  "receipts": [
    {
      "name": "Luigi's",
      "paidBy": "Maya",
      "items": [
        {
          "name": "Steak",
          "costCents": 3200,
          "quantity": 1,
          "personNames": ["Jon"]
        },
        {
          "name": "Wine",
          "costCents": 4800,
          "quantity": 2,
          "personNames": ["Maya", "Jon"]
        }
      ],
      "taxCents": 710,
      "tipPercent": 20
    }
  ]
}`;

type Client = "chatgpt" | "claude" | "claude-code" | "codex";

const CLIENTS: { id: Client; label: string }[] = [
  { id: "chatgpt", label: "ChatGPT" },
  { id: "claude", label: "Claude" },
  { id: "claude-code", label: "Claude Code" },
  { id: "codex", label: "Codex" },
];

function Code({ children }: { children: string }) {
  return <code className={CODE_CLASS}>{children}</code>;
}

function Strong({ children }: { children: ReactNode }) {
  return <span className={STRONG_CLASS}>{children}</span>;
}

function Steps({ children }: { children: ReactNode }) {
  return (
    <ol className="list-decimal pl-5 space-y-2 marker:text-zinc-400 dark:marker:text-white/40 marker:font-semibold">
      {children}
    </ol>
  );
}

function TerminalTip() {
  return (
    <p>
      These run in a terminal. On a Mac, press <Strong>⌘ Space</Strong>, type{" "}
      <Strong>Terminal</Strong> and press Enter. On Windows, open the Start menu and search for{" "}
      <Strong>PowerShell</Strong>. Paste the command, press Enter, and you're done.
    </p>
  );
}

function ClientSteps({ client, endpoint }: { client: Client; endpoint: string }) {
  if (client === "chatgpt")
    return (
      <>
        <p className={NOTE_CLASS}>
          ChatGPT only allows custom connectors on paid plans, through a setting called Developer
          mode. On a work or school account, an admin may have to switch it on for you.
        </p>
        <Steps>
          <li>
            Go to <Strong>chatgpt.com</Strong>, click your name in the bottom-left corner, and open{" "}
            <Strong>Settings</Strong>.
          </li>
          <li>
            Open <Strong>Apps</Strong> (called <Strong>Connectors</Strong> on some accounts), then{" "}
            <Strong>Advanced settings</Strong>, and turn on <Strong>Developer mode</Strong>. ChatGPT
            will warn you about unverified apps. That warning is normal for any app you add
            yourself.
          </li>
          <li>
            Back on the Apps page, click <Strong>Create</Strong>. Name it{" "}
            <Strong>Bill Splitter</Strong>, paste the link from step 1 into the URL box, and set
            authentication to <Strong>No authentication</Strong>. Confirm the warning and click{" "}
            <Strong>Create</Strong>.
          </li>
          <li>
            Start a new chat, click the <Strong>+</Strong> button, choose{" "}
            <Strong>Developer mode</Strong> (it may be under <Strong>More</Strong>), and switch on
            Bill Splitter.
          </li>
        </Steps>
      </>
    );

  if (client === "claude")
    return (
      <>
        <p>This works the same on claude.ai and in the Claude desktop app.</p>
        <Steps>
          <li>
            Click your name in the bottom-left corner and open <Strong>Settings</Strong> (newer
            versions call it <Strong>Customize</Strong>), then go to <Strong>Connectors</Strong>.
          </li>
          <li>
            Click <Strong>Add custom connector</Strong>. On some versions it's behind a{" "}
            <Strong>+</Strong> button.
          </li>
          <li>
            Name it <Strong>Bill Splitter</Strong> and paste the link from step 1 into the URL box.
            Leave the advanced and OAuth fields empty, then click <Strong>Add</Strong>.
          </li>
          <li>
            In a chat, open the tools menu (the <Strong>+</Strong> or sliders button under the
            message box) and check that Bill Splitter is switched on.
          </li>
        </Steps>
        <p className={NOTE_CLASS}>
          On a Team or Enterprise plan, an owner adds the connector once under Organization
          settings, then Connectors. Everyone else finds it in their own Connectors list. Free
          accounts can add one custom connector.
        </p>
      </>
    );

  if (client === "claude-code")
    return (
      <>
        <TerminalTip />
        <CodeBlock
          lang="bash"
          label="Terminal"
          code={`claude mcp add --transport http --scope user bill-splitter ${endpoint}`}
        />
        <p>
          <Code>--scope user</Code> makes Bill Splitter available in every folder, not just the one
          you're in. To check it worked, start Claude Code with <Code>claude</Code> and type{" "}
          <Code>/mcp</Code>. Bill Splitter should be in the list.
        </p>
      </>
    );

  return (
    <>
      <TerminalTip />
      <CodeBlock
        lang="bash"
        label="Terminal"
        code={`codex mcp add bill-splitter --url ${endpoint}`}
      />
      <p>
        If you'd rather edit the settings file by hand, add these lines to{" "}
        <Code>~/.codex/config.toml</Code>:
      </p>
      <CodeBlock
        lang="toml"
        label="~/.codex/config.toml"
        code={`[mcp_servers.bill-splitter]\nurl = "${endpoint}"`}
      />
      <p>
        The Codex command line, the editor extension and the desktop app all read this file. Restart
        Codex, then type <Code>/mcp</Code> to check that Bill Splitter is listed.
      </p>
    </>
  );
}

export function McpGuide({ onThemeChange }: { onThemeChange: (theme: ThemeName) => void }) {
  const { flat } = useTheme();
  const [client, setClient] = useState<Client>("chatgpt");
  const endpoint = `${window.location.origin}/mcp`;

  const jsonConfig = JSON.stringify(
    { mcpServers: { "bill-splitter": { url: endpoint } } },
    null,
    2,
  );

  return (
    <div className="min-h-screen">
      <Header onThemeChange={onThemeChange} crumb="MCP guide" />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-6 space-y-6">
        <div>
          <h1 className="font-serif text-5xl sm:text-7xl leading-none text-zinc-900 dark:text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.15)]">
            Split bills from your AI assistant
          </h1>
          <p
            className={`${flat ? "text-zinc-600 dark:text-white/70" : "text-zinc-800 dark:text-white/80"} mt-4 text-[15px] leading-relaxed`}
          >
            You can hook Bill Splitter up to ChatGPT, Claude and a few other AI apps. After that,
            send the app a photo of a receipt, tell it who had what, and it replies with a link to
            the finished split. Setup takes a couple of minutes and you only do it once.
          </p>
        </div>

        <Section title="Copy this link" subtitle="Step 1">
          <div className={BODY_CLASS}>
            <p>This is the address your AI app will talk to. You'll paste it in the next step.</p>
            <CodeBlock code={endpoint} label="Bill Splitter MCP link" />
          </div>
        </Section>

        <Section title="Add it to your app" subtitle="Step 2" delay={0.05}>
          <div className={BODY_CLASS}>
            <div
              role="tablist"
              aria-label="AI app"
              className="flex flex-wrap gap-1 p-1 rounded-2xl bg-black/5 dark:bg-white/5"
            >
              {CLIENTS.map((option) => (
                <button
                  key={option.id}
                  role="tab"
                  aria-selected={client === option.id}
                  onClick={() => setClient(option.id)}
                  className={`flex-1 min-w-[6.5rem] h-9 px-3 rounded-xl text-[13px] font-medium transition-colors ${client === option.id ? TAB_ON : TAB_OFF}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div role="tabpanel" className="space-y-3 pt-1">
              <ClientSteps client={client} endpoint={endpoint} />
            </div>
            <p className="text-xs text-zinc-500 dark:text-white/50">
              These apps rename their menus now and then. If a button has a slightly different name,
              look for anything about connectors, apps or MCP.
            </p>
          </div>
        </Section>

        <Section title="Send it a receipt" subtitle="Step 3" delay={0.1}>
          <div className={BODY_CLASS}>
            <p>
              Attach a photo of the receipt (or type out what was ordered) and say who shared what
              and who paid. Mentioning Bill Splitter by name helps the app pick the right tool. For
              example:
            </p>
            <CodeBlock code={EXAMPLE_PROMPT} label="Example message" />
            <p>
              The link opens a receipt that shows each person's share and who owes whom. Have a
              quick look at the items before you send it to the group, since the app can misread a
              blurry photo. If something is off, tell it what to fix and ask for a new link.
            </p>
            <p>Tax and tip can be a percent ("20% tip") or a dollar amount ("tax was $7.10").</p>
          </div>
        </Section>

        <Section title="Good to know" delay={0.15}>
          <div className={BODY_CLASS}>
            <p>
              <Strong>No account needed.</Strong> Bill Splitter doesn't ask you to sign in.
            </p>
            <p>
              <Strong>Nothing is saved on the server.</Strong> The whole bill is packed into the
              link itself, so anyone with the link can see it and nobody else can. Bills made this
              way don't show up under Your bills.
            </p>
            <p>
              <Strong>The app doesn't use it?</Strong> Start a new chat, check that Bill Splitter is
              switched on, and mention it by name. If it won't connect at all, update the app. Bill
              Splitter uses a recent version of MCP (2026-07-28) that older versions don't support.
            </p>
            <p>
              <Strong>"Too many requests"?</Strong> Each network gets about 60 requests a minute.
              Wait a minute and try again.
            </p>
          </div>
        </Section>

        <Section title="For developers" subtitle="Other clients and the tool schema" delay={0.2}>
          <div className={BODY_CLASS}>
            <p>
              The server speaks streamable HTTP with the stateless 2026-07-28 protocol and needs no
              auth. Clients that use an <Code>mcpServers</Code> JSON file usually accept this (key
              names vary by client):
            </p>
            <CodeBlock lang="json" label="mcp.json" code={jsonConfig} />
            <p>
              It exposes one tool, <Code>create_bill</Code>. People are referred to by name, so
              every name in <Code>paidBy</Code> and <Code>personNames</Code> has to match one in{" "}
              <Code>people</Code>.
            </p>
            <dl className="divide-y divide-black/5 dark:divide-white/10">
              {FIELDS.map(([field, about]) => (
                <div key={field} className="py-2 grid sm:grid-cols-[12rem_1fr] gap-1 sm:gap-3">
                  <dt>
                    <Code>{field}</Code>
                  </dt>
                  <dd>{about}</dd>
                </div>
              ))}
            </dl>
            <CodeBlock lang="json" label="create_bill input" code={EXAMPLE_INPUT} />
            <p>
              It returns the validated bill, the encoded URL fragment, and a <Code>url</Code> ready
              to open.
            </p>
          </div>
        </Section>

        <Footer />
      </main>
    </div>
  );
}
