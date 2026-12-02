export type Category =
  | 'ai-bots'
  | 'search-engines'
  | 'seo-tools'
  | 'monitoring'
  | 'social-previews'
  | 'feed-readers'
  | 'archivers'
  | 'http-clients';

export declare const CATEGORIES: readonly Category[];
export declare const LABELS: Readonly<Record<Category, string>>;
export declare const lists: Readonly<Record<Category, readonly string[]>>;
export declare const allBots: readonly string[];

export declare function match(userAgent: string | null | undefined): { pattern: string; category: Category } | null;
export declare function isBot(userAgent: string | null | undefined, categories?: readonly Category[]): boolean;
export declare function category(userAgent: string | null | undefined): Category | null;
export declare function isAIBot(userAgent: string | null | undefined): boolean;
export declare function toRegExp(categories?: readonly Category[]): RegExp;
