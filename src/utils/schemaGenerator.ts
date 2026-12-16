// Helper functions for generating schema markup
import { SITE_URL, SITE_CONFIG, SCHEMA_IDS } from './siteConfig';

interface FAQItem {
  question: string;
  answer: string;
}

// Strip HTML tags from answer text
function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function generateFAQSchema(items: FAQItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: stripHtml(item.answer)
      }
    }))
  };
}

export function generateLocalBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': ['LegalService', 'Attorney'],
    '@id': SCHEMA_IDS.legalService,
    name: SITE_CONFIG.name,
    description:
      'Profesjonalne usługi prawne w Białymstoku. Prawo cywilne, karne, rodzinne i gospodarcze, prawo pracy, windykacja należności, ochrona praw zwierząt, błędy weterynaryjne.',
    image: `${SITE_URL}/logo-small.webp`,
    url: `${SITE_URL}/`,
    telephone: SITE_CONFIG.contact.phone,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE_CONFIG.address.street,
      addressLocality: SITE_CONFIG.address.city,
      postalCode: SITE_CONFIG.address.postalCode,
      addressCountry: SITE_CONFIG.address.country
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: SITE_CONFIG.coordinates.latitude,
      longitude: SITE_CONFIG.coordinates.longitude
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: SITE_CONFIG.hours.weekdays.opens,
        closes: SITE_CONFIG.hours.weekdays.closes
      }
    ],
    areaServed: [
      {
        '@type': 'City',
        name: 'Białystok'
      },
      {
        '@type': 'State',
        name: 'Podlaskie'
      },
      {
        '@type': 'Country',
        name: 'Polska'
      }
    ],
    founder: { '@id': SCHEMA_IDS.person },
    sameAs: [SITE_CONFIG.social.facebook]
  };
}

export function generateWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': SCHEMA_IDS.website,
    url: `${SITE_URL}/`,
    name: SITE_CONFIG.name,
    alternateName: 'Kancelaria Kalinowska',
    inLanguage: 'pl-PL',
    publisher: { '@id': SCHEMA_IDS.legalService }
  };
}

export function generatePersonSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': SCHEMA_IDS.person,
    name: 'Diana Magdalena Kalinowska',
    jobTitle: 'Radca Prawny',
    image: `${SITE_URL}/hero1.webp`,
    worksFor: { '@id': SCHEMA_IDS.legalService },
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE_CONFIG.address.city,
      addressCountry: SITE_CONFIG.address.country
    },
    telephone: SITE_CONFIG.contact.phone,
    url: `${SITE_URL}/o-nas/`,
    knowsAbout: [
      'Prawo cywilne',
      'Prawo rodzinne',
      'Prawo karne',
      'Prawo gospodarcze',
      'Prawo pracy',
      'Windykacja należności',
      'Prawna ochrona zwierząt'
    ]
  };
}

export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  };
}

// Article author as a person: the professional title ("r. pr.") goes to
// `honorificPrefix`, so that `name` holds the first and last name only.
function generateAuthorSchema(author: string) {
  const [, honorificPrefix, name] =
    author.trim().match(/^(r\.\s*pr\.)\s+(.+)$/i) ?? [];

  return {
    '@type': 'Person',
    name: name ?? author.trim(),
    ...(honorificPrefix ? { honorificPrefix } : {}),
    jobTitle: 'Radca Prawny',
    url: `${SITE_URL}/o-nas/`
  };
}

/**
 * `title` is the article's own title (no site suffix) and `image`
 * must be an absolute URL.
 */
export function generateArticleSchema(article: {
  title: string;
  description: string;
  publishDate: Date;
  modifiedDate?: Date;
  author: string;
  image?: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    image: article.image || `${SITE_URL}/logo-small.webp`,
    datePublished: article.publishDate.toISOString(),
    dateModified: (article.modifiedDate || article.publishDate).toISOString(),
    author: generateAuthorSchema(article.author),
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo-small.webp`
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': article.url
    }
  };
}

export function toJsonLd(schema: any) {
  return `<script type="application/ld+json">${JSON.stringify(schema, null, 0)}</script>`;
}
