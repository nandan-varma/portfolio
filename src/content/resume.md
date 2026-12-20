# Nandan Varma Pericharla

Also written as Nandan Varma. Software engineer based in Seattle, WA.

- Email: contact@nandan.fyi
- Phone: 206-837-3361
- Website: https://www.nandan.fyi
- GitHub: https://github.com/nandan-varma
- LinkedIn: https://www.linkedin.com/in/nandanvarma/
- Resume (PDF): https://www.nandan.fyi/resume

## Education

- **Seattle University** - M.S. Computer Science, GPA 3.5/4.0 (June 2026)
- **JNTU BVRIT** - B.Tech. Computer Science & Data Science, GPA 8.23/10 (August 2024)

Coursework: Distributed Systems, Software Architecture and Design, Software as a Service, Advanced Data Structures.

## Professional experience

### Software Engineering Intern - Highspot (Seattle, WA, Jul 2025 - Sep 2025)

- Worked on building an AI assistant in Highspot's web platform, shipped to all customers; owned its AI tools and LLM orchestration. It halved the time users took to complete tasks, and 20% of eligible accounts adopted it in the first week.
- Designed tool schemas and routing so the model calls 4 existing microservices (vector search, meetings, transcription, content) with the signed-in user's permissions.
- Built the React chat interface that answers questions from large content collections, with streamed responses, citations and inline summaries.
- Built an offline eval set and checks for tool arguments, user permissions and source citations that caught auth failures, wrong tool calls and hallucinated data.
- Wrote design docs, added tests to CI, reviewed code, demoed to leadership and ran knowledge transfers.

Write-up: https://www.nandan.fyi/blog/highspot.md

## Projects

### PushStack - GitHub-Compatible Code Forge (Mar 2026 - Present)

https://git.nandan.fyi

- Processed a full push of a ~9.7k-object repository in 1.2 s of server-side receive-pack time by reading blob types from pack entry headers instead of decompressing every blob.
- Implemented Git smart HTTP clone, fetch and push on Cloudflare R2 with no Git binary or local disk, and open-sourced the storage layer as git-fs-s3 (880+ npm downloads a month).
- Rendered a cold pull request page in 8 storage reads and served repeat file views with zero storage reads, using a Git object cache with HTTP range reads on Cloudflare R2.
- Built GitHub-compatible REST and GraphQL APIs for issues and pull requests on PostgreSQL; the unmodified GitHub CLI works against the forge, device-flow login included.
- Built a React and TypeScript code browser with side-by-side diffs for pull request review.
- Wrote ~2,400 tests, including API contract tests, Playwright browser suites and HTTPS smoke tests that drive the real git and gh clients in CI.

### Tallo - Job Search Data Platform (Oct 2026 - Present)

https://tallo.nandan.fyi

- Built a job data platform on Cloudflare Workers that has collected 3.44M postings from 11,054 company boards across 32 applicant tracking systems, served through a public, paginated REST API.
- Modeled the postings in a dbt and DuckDB warehouse over Parquet on Cloudflare R2, enforced by 57 data-quality tests for uniqueness, not-null, accepted values and source freshness.
- Provisioned a serverless AWS ingestion pipeline (Lambda, SQS message queues, EventBridge, DynamoDB) as infrastructure as code with Terraform, monitored by CloudWatch alarms and SNS alerts.
- Designed fault-tolerant collection, idempotent by run ID and sharded by board hash, so an interrupted run resumes cleanly and never marks a live posting closed.

### SwiftAgentKit - Swift AI SDK (Oct 2025 - Present)

https://github.com/nandan-varma/SwiftAgentKit

- Built SwiftAgentKit 2.0: one Swift 6.2 API for generation, streaming, structured output and agents across OpenAI, Anthropic, local models and Apple's on-device Foundation Models, with 406 tests in CI.
- Built a tool-calling agent loop that validates every model-generated argument against JSON Schema before execution, with step budgets, stop conditions, retries, timeouts and cancellation.

More projects, with details, stack and design decisions on each project's page (all projects: https://www.nandan.fyi/projects.md):

<!-- featured-projects -->

## Technical skills

- **Languages:** TypeScript, Python, SQL, C, C++, Rust, Swift, Ruby, Java
- **Web & Mobile:** React, Next.js, Node.js, REST APIs, GraphQL, FastAPI, React Native, SwiftUI, TanStack Query, Zod
- **Data & Cloud:** PostgreSQL, DuckDB, Parquet, dbt, AWS Lambda, DynamoDB, Terraform, Cloudflare Workers, SQS
- **Systems & Tools:** Git, Linux, LLVM, WebAssembly, Playwright, Vitest, CI/CD, GitHub Actions, Tool Calling

## Open source

Merged pull requests:

- apple/swift-openapi-generator #971: Added a JSON Schema for generator configuration. https://github.com/apple/swift-openapi-generator/pull/971
- apple/swift-openapi-runtime #223: Decoded unescaped + as a space in server queries. https://github.com/apple/swift-openapi-runtime/pull/223
- apple/swift-openapi-runtime #227: Separated query-space encoding and decoding settings. https://github.com/apple/swift-openapi-runtime/pull/227
- isomorphic-git #2450: Fixed annotated tags in checkout, branch, merge and commit. https://github.com/isomorphic-git/isomorphic-git/pull/2450

## Leadership

- **Technical Coordinator, Metarics (2021 - 2024):** Raised participation by 30%; reviewed 150+ projects across 4 hackathons.
- **Team Lead, Smart India Hackathon (2022 - 2023):** Led a 6-member team to deliver a safety app in 48 hours.
