import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

// Each entry is a folder: <slug>/index.mdx plus its own components/ and assets/ (see DESIGN.md).
// The folder name is the entry id and URL slug.
const entryFolder = ({ entry }: { entry: string }) => entry.split('/')[0];

const projectSchema = z.object({
	title: z.string(),
	description: z.string(),
	// Transform string to Date object
	date: z.string(),
	updatedDate: z.coerce.date().optional(),
	emoji: z.string().optional(),
	heroImage: z.string().optional(),
	repository: z.string().optional(),
	url: z.string().optional(),
	published: z.boolean(),
})

const blogSchema = z.object({
	title: z.string(),
	description: z.string(),
	// Transform string to Date object
	date: z.string(),
	updatedDate: z.coerce.date().optional(),
	draft: z.boolean().optional()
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

export type Project = z.infer<typeof projectSchema>;
export type Blog = z.infer<typeof blogSchema>;


