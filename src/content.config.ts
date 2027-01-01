import { glob } from 'astro/loaders';
import { defineCollection, type SchemaContext } from 'astro:content';
import { z } from 'astro/zod';

// Each entry is a folder: <slug>/index.mdx plus its own components/ and assets/ (see DESIGN.md).
// The folder name is the entry id and URL slug.
const entryFolder = ({ entry }: { entry: string }) => entry.split('/')[0];

const projectSchema = (_: SchemaContext) => z.object({
	title: z.string(),
	// One plain sentence for cards, search results and share images.
	description: z.string(),
	// What it is, in two or three words: "Code forge", "macOS app", "Swift SDK".
	kind: z.string().max(28).optional(),
	// YYYY-MM-DD the project started.
	date: z.string(),
	updatedDate: z.coerce.date().optional(),
	// The few technologies that define it, most important first.
	stack: z.array(z.string()).max(6).optional(),
	// Featured cards show this instead of the description: what it is, in a few words.
	tagline: z.string().max(60).optional(),
	// Up to three real, checkable numbers for the results band on the project page. Labels are a few
	// words, never a sentence. Give `before` to show a measured change as a comparison (see DESIGN.md).
	metrics: z.array(z.object({
		value: z.string().max(10),
		label: z.string().max(28),
		before: z.string().max(10).optional(),
		beforeLabel: z.string().max(12).optional(),
		afterLabel: z.string().max(12).optional(),
	})).max(3).optional(),
	// Describes the entry's components/Cover.astro for screen readers. Required when it has one.
	coverAlt: z.string().optional(),
	repository: z.string().optional(),
	url: z.string().optional(),
	published: z.boolean(),
})

const blogSchema = z.object({
	title: z.string(),
	description: z.string(),
	// YYYY-MM-DD published.
	date: z.string(),
	updatedDate: z.coerce.date().optional(),
	draft: z.boolean().optional(),
	// Describes the entry's components/Cover.astro for screen readers. Required when it has one.
	coverAlt: z.string().optional(),
})

const project = defineCollection({
	loader: glob({ base: './src/content/project', pattern: '*/index.{md,mdx}', generateId: entryFolder }),
	// Type-check frontmatter using a schema
	schema: projectSchema,
});

const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '*/index.{md,mdx}', generateId: entryFolder }),
	schema: blogSchema
})

export const collections = { project, blog };

export type Project = z.infer<ReturnType<typeof projectSchema>>;
export type Blog = z.infer<typeof blogSchema>;


