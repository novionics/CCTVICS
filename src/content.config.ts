import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const panduan = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/panduan' }),
  schema: z.object({
    judul: z.string(),
    ringkasan: z.string(),
    tanggal: z.coerce.date(),
  }),
});

export const collections = { panduan };
