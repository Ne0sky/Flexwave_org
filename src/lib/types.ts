export type Service = { id: string; name: string; slug: string; description: string; sort_order: number; cover_image_url?: string; cover_image_alt?: string };
export type Product = {
  id: string; name: string; slug: string; description: string; price: string;
  image_url: string; image_alt: string; featured: boolean; sort_order: number;
  service_ids?: string[];
};
