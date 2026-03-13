
import { SitemapEntry } from '../types';

const CORS_PROXY = 'https://corsproxy.io/?';

// Helper function to check if a URL is actually live and reachable
export const verifyUrlAccessible = async (url: string): Promise<boolean> => {
    try {
        // Increased timeout to 8s to handle slower sites
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        const proxyUrl = `${CORS_PROXY}${encodeURIComponent(url)}`;
        
        const response = await fetch(proxyUrl, {
            method: 'GET',
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);

        // Crucial Fix:
        // 404 means the specific page is gone -> Invalid.
        // 200-299 -> Valid.
        // 403 (Forbidden) / 401 (Unauthorized) / 5xx -> The server EXISTS but might block the proxy. 
        // We should consider these VALID candidates to avoid filtering out real companies.
        if (response.status === 404) {
            return false;
        }

        return true;
    } catch (e) {
        // Network error (DNS failed, connection refused) -> Indeed invalid/offline.
        return false;
    }
};

export const fetchSitemap = async (domain: string): Promise<SitemapEntry[]> => {
  // Normalize domain
  let url = domain.trim().toLowerCase();
  
  // Add protocol if missing
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = `https://${url}`;
  }

  // Enforce HTTPS
  if (url.startsWith('http://')) {
    url = url.replace('http://', 'https://');
  }

  // Remove www. to standardize on main domain
  url = url.replace('https://www.', 'https://');

  // Remove trailing slash
  url = url.replace(/\/$/, '');

  // Common sitemap locations to try
  const sitemapPaths = [
    '/sitemap.xml',
    '/sitemap_index.xml',
    '/wp-sitemap.xml', // WordPress 5.5+
    '/sitemap.php',
  ];

  for (const path of sitemapPaths) {
    try {
      const targetUrl = `${url}${path}`;
      const proxyUrl = `${CORS_PROXY}${encodeURIComponent(targetUrl)}`;
      
      const response = await fetch(proxyUrl);
      if (response.ok) {
        const text = await response.text();
        // Check if response looks like XML
        if (text.trim().startsWith('<?xml') || text.includes('<urlset') || text.includes('<sitemapindex')) {
          return await parseSitemapXml(text, url);
        }
      }
    } catch (e) {
      console.warn(`Failed to fetch ${path}`, e);
    }
  }

  // Fallback: Scrape homepage if no sitemap found
  console.log("Sitemap not found, attempting to scrape homepage...");
  try {
      const scrapedEntries = await scrapeHomepage(url);
      if (scrapedEntries.length > 0) {
          return scrapedEntries;
      }
  } catch (e) {
      console.warn("Homepage scraping failed", e);
  }

  // LAST RESORT: Return the homepage itself. 
  // This allows the App flow to continue to Gemini, where we will use Google Search Grounding 
  // to "browse" the site since we couldn't scrape it.
  console.warn("Auto-crawling failed. Returning homepage for AI Search Grounding fallback.");
  return [{ loc: url }];
};

const scrapeHomepage = async (url: string): Promise<SitemapEntry[]> => {
    try {
        const proxyUrl = `${CORS_PROXY}${encodeURIComponent(url)}`;
        const response = await fetch(proxyUrl);
        if (!response.ok) return [];
        
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const links = doc.getElementsByTagName('a');
        const entries: SitemapEntry[] = [];
        const seen = new Set<string>();

        // Base domain for checking internal links
        const urlObj = new URL(url);
        const hostname = urlObj.hostname;

        for (let i = 0; i < links.length; i++) {
            let href = links[i].getAttribute('href');
            if (!href) continue;

            // Handle relative links
            if (href.startsWith('/')) {
                href = `${url.replace(/\/$/, '')}${href}`;
            }

            try {
                // Check if valid URL and internal
                const linkUrl = new URL(href, url); // Handle relative urls properly using base
                
                // Compare hostnames (ignoring www mismatch if needed, but strict for now is safer)
                // We want links that share the same main domain
                if (linkUrl.hostname.replace('www.', '') === hostname.replace('www.', '') && !seen.has(linkUrl.href)) {
                     // Basic filtering of obvious non-content
                     const lowerHref = linkUrl.href.toLowerCase();
                     if (!lowerHref.includes('#') && 
                         !lowerHref.startsWith('mailto:') && 
                         !lowerHref.startsWith('tel:') && 
                         !lowerHref.startsWith('javascript:')) {
                        seen.add(linkUrl.href);
                        entries.push({ loc: linkUrl.href });
                     }
                }
            } catch (e) {
                // invalid url, ignore
            }
        }
        
        return entries;
    } catch (e) {
        console.warn("Homepage scraping failed", e);
        return [];
    }
};

const parseSitemapXml = async (xmlString: string, baseUrl: string): Promise<SitemapEntry[]> => {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlString, "text/xml");

  // Check for sitemap index (nested sitemaps)
  const sitemaps = xmlDoc.getElementsByTagName("sitemap");
  if (sitemaps.length > 0) {
    let allEntries: SitemapEntry[] = [];
    // Limit nested fetching to prevent abuse/timeouts - take first 3 relevant sitemaps
    // Prioritize "post", "page", "article" in the name
    const sitemapNodes = Array.from(sitemaps);
    const sortedSitemaps = sitemapNodes.sort((a, b) => {
      const locA = a.getElementsByTagName("loc")[0]?.textContent || "";
      const locB = b.getElementsByTagName("loc")[0]?.textContent || "";
      const isPostA = locA.includes('post') || locA.includes('article') || locA.includes('blog');
      const isPostB = locB.includes('post') || locB.includes('article') || locB.includes('blog');
      return (isPostB ? 1 : 0) - (isPostA ? 1 : 0);
    });

    const limit = Math.min(sortedSitemaps.length, 3);
    
    for (let i = 0; i < limit; i++) {
      const loc = sortedSitemaps[i].getElementsByTagName("loc")[0]?.textContent;
      if (loc) {
        try {
            const proxyUrl = `${CORS_PROXY}${encodeURIComponent(loc)}`;
            const response = await fetch(proxyUrl);
            if (response.ok) {
                const text = await response.text();
                const entries = await parseUrlSet(text);
                allEntries = [...allEntries, ...entries];
            }
        } catch (e) {
            console.warn(`Failed to fetch child sitemap: ${loc}`, e);
        }
      }
    }
    return allEntries;
  }

  return parseUrlSet(xmlString);
};

const parseUrlSet = async (xmlString: string): Promise<SitemapEntry[]> => {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, "text/xml");
    const urls = xmlDoc.getElementsByTagName("url");
    const entries: SitemapEntry[] = [];

    for (let i = 0; i < urls.length; i++) {
        const loc = urls[i].getElementsByTagName("loc")[0]?.textContent;
        const lastmod = urls[i].getElementsByTagName("lastmod")[0]?.textContent;
        if (loc) {
            entries.push({
                loc,
                lastmod: lastmod || undefined
            });
        }
    }
    return entries;
};

export const extractSlugsFromUrls = (entries: SitemapEntry[]): { urls: string[], totalValid: number } => {
    // Extended filter to remove non-content pages often found in raw scraping
    const ignored = [
        '/tag/', '/category/', '/author/', '/page/', 
        '.jpg', '.png', '.pdf', '.svg', '.css', '.js',
        'wp-content', 'wp-includes', 'wp-json', 'wp-admin',
        '/login', '/cadastro', '/signin', '/signup', '/register',
        '/cart', '/carrinho', '/checkout', '/minha-conta', '/my-account',
        '/search', '/busca', '/procurar',
        '/privacy-policy', '/politica-privacidade', '/terms', '/termos'
    ];
    
    // First filter, then count, then slice
    const validEntries = entries
        .filter(entry => !ignored.some(ignore => entry.loc.toLowerCase().includes(ignore)));
    
    const totalValid = validEntries.length;
    
    const urls = validEntries
        .map(entry => entry.loc)
        .slice(0, 150); // Limit context window usage for Gemini

    return { urls, totalValid };
};
