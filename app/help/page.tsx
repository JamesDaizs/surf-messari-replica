import { Card } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";

export const metadata = {
  title: "Help · Surf Research",
};

export default function HelpPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Help</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Get up and running with Surf Research.
        </p>
      </header>

      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-2">Surf API Documentation</h2>
        <p className="text-muted-foreground mb-4">
          All data on this site comes from the Surf API. Full reference, endpoints, and authentication details are documented at:
        </p>
        <a
          href="https://www.asksurf.ai/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          www.asksurf.ai/docs
          <ExternalLink className="h-3 w-3" />
        </a>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-2">Open Source</h2>
        <p className="text-muted-foreground mb-4">
          This entire interface is MIT-licensed. Fork it, customize it, deploy your own.
        </p>
        <a
          href="https://github.com/asksurf-ai/open-surf-research"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          View on GitHub
          <ExternalLink className="h-3 w-3" />
        </a>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">FAQ</h2>
        <dl className="space-y-4 text-sm">
          <div>
            <dt className="font-semibold mb-1">How do I get an API key?</dt>
            <dd className="text-muted-foreground">
              Sign up at{" "}
              <a
                href="https://www.asksurf.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                asksurf.ai
              </a>
              . The free tier covers most personal use.
            </dd>
          </div>
          <div>
            <dt className="font-semibold mb-1">Are my watchlists synced across devices?</dt>
            <dd className="text-muted-foreground">
              Not yet. v1 stores them in your browser&apos;s localStorage. Account-bound watchlists are coming.
            </dd>
          </div>
          <div>
            <dt className="font-semibold mb-1">Why are some panels empty for some tokens?</dt>
            <dd className="text-muted-foreground">
              Surf&apos;s data coverage varies by token. Long-tail tokens may lack social, funding, or DeFi data. The panels gracefully hide rather than error.
            </dd>
          </div>
          <div>
            <dt className="font-semibold mb-1">Is there a mobile app?</dt>
            <dd className="text-muted-foreground">
              Not yet. The site is mobile-responsive, but a dedicated app is on the roadmap.
            </dd>
          </div>
          <div>
            <dt className="font-semibold mb-1">Can I run my own copy?</dt>
            <dd className="text-muted-foreground">
              Yes. Clone the GitHub repo, set{" "}
              <code className="text-xs bg-muted px-1 py-0.5 rounded">SURF_API_KEY</code> in your
              environment, and{" "}
              <code className="text-xs bg-muted px-1 py-0.5 rounded">bun dev</code>. Deploy to
              Vercel with one click.
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
