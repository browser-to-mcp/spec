# Browser Workflow Tools for MCP

[Read the draft](https://browser-to-mcp.github.io/spec/) ·
[Implementation](https://github.com/browser-to-mcp/browser-to-mcp) ·
[Discuss the proposal](https://github.com/browser-to-mcp/spec/issues)

A community proposal for turning a reviewed browser workflow into a typed,
read-only Model Context Protocol tool. This draft tracks the local V0
implementation at [`dfab665`](https://github.com/browser-to-mcp/browser-to-mcp/tree/dfab6655f413b32db35a8c80d2ca36dbe3a8829d).
It has no official W3C or MCP standards status.

## Find a section

| Topic | What it covers |
| --- | --- |
| [Quick start](https://browser-to-mcp.github.io/spec/#quick-start) | Validate, inspect, replay and serve the bundled Hacker News workflow. |
| [Workflow contract](https://browser-to-mcp.github.io/spec/#contract) | YAML, typed inputs, eight actions, records, numbered pages and assertions. |
| [Browser policy](https://browser-to-mcp.github.io/spec/#security) | Allowed hosts, requests, capabilities and native WebMCP discovery. |
| [MCP interface](https://browser-to-mcp.github.io/spec/#mcp) | STDIO servers, schemas, results, errors and trace provenance. |
| [Creating drafts](https://browser-to-mcp.github.io/spec/#authoring) | Recording, authoring, the local interface and assistant or provider build jobs. |
| [Draft verification](https://browser-to-mcp.github.io/spec/#verification) | Independent checks, approval, version history and shared catalogs. |
| [Evidence](https://browser-to-mcp.github.io/spec/#evaluation) | Controlled checks, dated live observations, open questions and conformance. |

The developer server loads validated YAML directly. The library server exposes
approved, published versions and keeps its startup snapshot until restarted.
Keeping a draft never publishes it.

## Edit and preview

[`index.bs`](index.bs) contains the proposal and examples. The page template,
local artwork, styles and optional browser controls live in [`assets/`](assets/).
The publication has no external runtime dependencies.

1. Edit the source or template. Run `python3 build.py` with Python 3.9+ to regenerate [`index.html`](index.html).
2. Open `index.html` directly. Use Cmd/Ctrl + K to search. Without JavaScript, all sections and commands remain readable.
3. Run `python3 build.py --check` and include the regenerated HTML with your changes. The Pages workflow checks it before deployment.

To check the standards source separately with Bikeshed, run
`uvx --python 3.12 bikeshed spec index.bs /tmp/browser-workflow-tools.html`.

When updating the implementation snapshot, check the example YAML, compiled
digest, CLI arguments and evidence links against that checkout. Keep fixture
results, live runs and human measurements separate.

## License

[Apache-2.0](LICENSE)
