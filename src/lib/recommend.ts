const experienceBullets = [
    "Designed and shipped an AI feature using LLM tool-calling across multiple microservices, cutting user intent-to-action time by 50% and reaching 20% adoption in the first week.",
    "Built a React chat interface and inline content summarization features deployed to production, reducing time users spent searching large content collections.",
    "Engineered an LLM-powered dynamic compilation engine that tracked content changes over time and automatically regenerated accurate outputs, reducing stale content issues.",
    "Built an intelligent meeting summarization tool that searched distributed content repositories and injected relevant video clips into summaries for visual context.",
];

export type Field = {
    label: string;
    value: string;
    sensitive?: boolean;
    copyValue?: string;
    note?: string;
    plain?: boolean;
};

export const sections: { title: string; note?: string; fields: Field[] }[] = [
    {
        title: "Personal Info",
        fields: [
            { label: "Full name", value: "Nandan Varma Pericharla" },
            { label: "Email", value: "contact@nandan.fyi" },
            { label: "Phone", value: "206-837-3361", sensitive: true },
            { label: "Location", value: "Seattle, WA" },
            {
                label: "LinkedIn",
                value: "linkedin.com/in/nandanvarma",
                copyValue: "https://linkedin.com/in/nandanvarma",
            },
            {
                label: "Website",
                value: "nandan.fyi",
                copyValue: "https://nandan.fyi",
            },
            {
                label: "GitHub",
                value: "github.com/nandan-varma",
                copyValue: "https://github.com/nandan-varma",
            },
        ],
    },
    {
        title: "Work Authorization",
        fields: [
            { label: "Authorized to work in the US?", value: "Yes" },
            { label: "Require visa sponsorship (now or future)?", value: "No" },
            {
                label: "Citizenship / work status",
                value: "F1-OPT (authorized to work without sponsorship)",
            },
            { label: "US citizen or permanent resident?", value: "No" },
            { label: "Security clearance", value: "No" },
        ],
        note: "Answer sponsorship questions “No” — F1-OPT (starts Aug 10, 2026) plus an approved STEM OPT extension cover work authorization through ~Aug 2029. No need to bring up visa type beyond OPT.",
    },
    {
        title: "Experience",
        fields: [
            { label: "Job title", value: "Software Engineering Intern" },
            { label: "Company", value: "Highspot" },
            { label: "Location", value: "Seattle, WA" },
            { label: "Employment type", value: "Internship" },
            { label: "Start date", value: "July 2025" },
            { label: "End date", value: "September 2025" },
            { label: "Currently employed here?", value: "No" },
            {
                label: "Description",
                value: "Copy description",
                copyValue: experienceBullets.join("\n"),
            },
        ],
    },
    {
        title: "Education",
        fields: [
            {
                label: "Highest degree",
                value: "Master's (M.S. in Computer Science)",
            },
            { label: "Graduate school", value: "Seattle University" },
            { label: "Graduate graduation date", value: "June 2026" },
            { label: "Graduate GPA", value: "3.5 / 4.0" },
            {
                label: "Undergrad school",
                value: "Jawaharlal Nehru Technological University (BVRIT)",
            },
            {
                label: "Undergrad degree",
                value: "B.Tech. in Computer Science (Data Science)",
            },
            { label: "Undergrad graduation date", value: "August 2024" },
            { label: "Undergrad GPA", value: "8.23 / 10" },
        ],
    },
    {
        title: "Employment Details",
        fields: [
            {
                label: "Start date / availability",
                value: "Immediately (June 2026 if asked for graduation)",
                plain: true,
            },
            { label: "Notice period", value: "Immediate" },
            {
                label: "Desired salary",
                value: "$90,000",
                note: "Match the posted range if the listing gives one — this figure is only for forms with no range.",
            },
            { label: "Employment type", value: "Full-time" },
            { label: "Location preference", value: "Open to remote or hybrid" },
            { label: "Willing to relocate?", value: "Yes" },
            {
                label: "Years of professional experience",
                value: "Entry level",
                note: "~3-month Software Engineering Internship at Highspot (Jul–Sep 2025); graduating June 2026 — no full year of experience yet.",
            },
            { label: "Current employer", value: "Seattle University" },
            { label: "Current role", value: "Graduate Student" },
        ],
    },
    {
        title: "Skills",
        fields: [
            {
                label: "Languages",
                value: "Java, Python, C/C++, TypeScript, JavaScript, Go, Rust, SQL, Bash",
            },
            {
                label: "Cloud & DevOps",
                value: "AWS, GCP, Azure, Docker, CI/CD, Linux",
            },
            {
                label: "Distributed Systems",
                value: "Microservices, fault-tolerant service design, scalable data pipelines",
            },
            { label: "Databases", value: "PostgreSQL, SQLite, NoSQL" },
            { label: "Frameworks", value: "React, Next.js, Node.js, Express" },
            {
                label: "AI/ML",
                value: "LLM integration, prompt engineering, OpenAI API, AI-assisted development tools",
            },
            { label: "Mobile", value: "React Native, Expo, SQLite, EAS" },
            {
                label: "Native / Desktop",
                value: "Swift, SwiftUI, AppKit, Tauri, Rust",
            },
            {
                label: "Security",
                value: "Auth/RBAC design, capability-based security models, dependency/resource-exhaustion hardening, observability & incident triage",
            },
        ],
    },
];
