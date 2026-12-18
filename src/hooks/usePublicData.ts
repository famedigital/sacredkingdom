import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { FALLBACK_BLOG_POSTS, FALLBACK_TESTIMONIALS, FALLBACK_TOURS } from '@/lib/fallback-data';

export interface Tour {
  id: string;
  title: string;
  slug: string;
  tagline?: string | null;
  description?: string | null;
  long_description?: string | null;
  hero_image_url?: string | null;
  hero_image_focal_x?: number | null;
  hero_image_focal_y?: number | null;
  thumbnail_url?: string | null;
  gallery_urls?: string[] | null;
  category?: string | null;
  duration?: number | null;
  duration_nights?: number | null;
  price?: number | null;
  show_price?: boolean | null;
  difficulty_level?: string | null;
  altitude_range?: string | null;
  best_season?: string[] | null;
  highlights?: string[] | null;
  itinerary?: Array<{
    day: string | number;
    title: string;
    location?: string;
    description: string;
    activities?: string[];
    meals?: string;
    accommodation?: string;
  }> | null;
  included_items?: string[] | null;
  excluded_items?: string[] | null;
  faqs?: Array<{ question: string; answer: string }> | null;
  is_featured?: boolean | null;
  is_active?: boolean | null;
}

export interface HeroSlide {
  id: string;
  title?: string | null;
  subtitle?: string | null;
  description?: string | null;
  image_url: string;
  mobile_image_url?: string | null;
  image_focal_x?: number | null;
  image_focal_y?: number | null;
  cta_text?: string | null;
  cta_link?: string | null;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content?: string;
  excerpt?: string | null;
  featured_image_url?: string | null;
  category?: string;
  author_name?: string;
  reading_time?: number;
  published_at?: string | null;
  created_at?: string | null;
}

export interface HomePayload {
  brand: {
    name: string;
    tagline: string;
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
    logoUrl: string;
  };
  heroSlides: HeroSlide[];
  featuredTours: Tour[];
  testimonials: Array<{ id?: string; name: string; location: string; text: string; rating: number; image?: string }>;
  journalPosts: BlogPost[];
  content: Record<string, unknown>;
}

export function useHomeData() {
  return useQuery({
    queryKey: ['public', 'home'],
    queryFn: () => apiFetch<HomePayload>('/api/public/home'),
    staleTime: 5 * 60 * 1000,
    placeholderData: {
      brand: {
        name: 'Sacred Kingdom Travel',
        tagline: 'Private Journeys Across the Thunder Dragon Kingdom',
        email: 'info@sacredkingdom.travel',
        phone: '+975 17 00 00 00',
        whatsapp: '',
        address: 'Thimphu, Kingdom of Bhutan',
        logoUrl: '/brand/logo-3d-quiet-luxury.png',
      },
      heroSlides: [],
      featuredTours: FALLBACK_TOURS,
      testimonials: FALLBACK_TESTIMONIALS,
      journalPosts: FALLBACK_BLOG_POSTS,
      content: {},
    },
  });
}

export function usePublicTours(category = 'all', q = '') {
  return useQuery({
    queryKey: ['public', 'tours', category, q],
    queryFn: () => {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.set('category', category);
      if (q) params.set('q', q);
      return apiFetch<{ tours: Tour[] }>(`/api/public/tours?${params.toString()}`);
    },
    staleTime: 5 * 60 * 1000,
    placeholderData: { tours: FALLBACK_TOURS },
  });
}

export function usePublicTour(slug: string) {
  const fallbackTour = FALLBACK_TOURS.find((t) => t.slug === slug);
  return useQuery({
    queryKey: ['public', 'tour', slug],
    queryFn: () => apiFetch<{ tour: Tour; related: Tour[] }>(`/api/public/tours/${slug}`),
    enabled: Boolean(slug),
    placeholderData: fallbackTour
      ? { tour: fallbackTour, related: FALLBACK_TOURS.filter((t) => t.slug !== slug).slice(0, 3) }
      : undefined,
  });
}

export function usePublicBlog() {
  return useQuery({
    queryKey: ['public', 'blog'],
    queryFn: () => apiFetch<{ posts: BlogPost[] }>('/api/public/blog'),
    staleTime: 5 * 60 * 1000,
    placeholderData: { posts: FALLBACK_BLOG_POSTS },
  });
}

export function usePublicBlogPost(slug: string) {
  const fallbackPost = FALLBACK_BLOG_POSTS.find((p) => p.slug === slug);
  return useQuery({
    queryKey: ['public', 'blog', slug],
    queryFn: () => apiFetch<{ post: BlogPost }>(`/api/public/blog/${slug}`),
    enabled: Boolean(slug),
    placeholderData: fallbackPost ? { post: fallbackPost } : undefined,
  });
}
