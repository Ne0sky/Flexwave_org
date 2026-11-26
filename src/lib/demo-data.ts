import type { Category, Product } from "./types";

// These are starter portfolio labels only. Replace them in /admin with real
// project categories, project names, descriptions and uploaded images.
export const demoCategories: Category[] = [
  { id: "cat-1", name: "Automotive", slug: "automotive", description: "Automotive branding projects", sort_order: 0 },
  { id: "cat-2", name: "Banners", slug: "banners", description: "Banner and large-format printing", sort_order: 1 },
  { id: "cat-3", name: "Healthcare", slug: "healthcare", description: "Healthcare signage projects", sort_order: 2 },
  { id: "cat-4", name: "Retail", slug: "retail", description: "Retail branding projects", sort_order: 3 }
];
export const demoProducts: Product[] = [];
