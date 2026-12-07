// Site-wide config — NOT a content collection. Webflow models this as two
// CMS collections (Practice Information, Practice Social Links) but both
// are effectively singletons, not repeatable content. See
// Skeleton-Build-Spec.md §4.2. Per-client values get filled in here (or in
// a sibling .json this module imports) during client intake.
//
// NOTE (2026-09-08): direct social-profile links used to live here as a
// plain array (`socialLinks`). They're now their own real content
// collection (src/content/social-links/, accessed via
// getAllSocialLinks()) so each platform's icon renders from the inline-SVG
// library in src/lib/icons/social.ts instead of a name string — see
// content.config.ts. googleReviewsLink/facebookReviewsLink/yelpReviewLink
// below are a different thing (review-platform CTA links used by
// ReputationWidget), unaffected by that move.

export interface SiteInfo {
  practiceName: string;
  // Fallback meta description for pages that have none of their own (else a generic clinic line).
  defaultDescription?: string;
  // The number SHOWN everywhere. Every tel: link dials callTrackingNumber when
  // set, else this — always build links with phoneHref() from
  // src/lib/utils/phone.ts, never by hand (check:links enforces one number).
  phoneNumber?: string;
  callTrackingNumber?: string; // e.g. "+18635914728" — dialed, never displayed
  // Wrong numbers in ported markup whose link text shows the practice line; rewritten to the tracking number.
  ownNumberAliases?: string[];
  email?: string;
  address?: string; // street line — see showStreetAddress
  addressLine2?: string; // "City, ST 00000"
  addressLocality?: string; // city, for the schema PostalAddress
  addressRegion?: string; // state, e.g. "FL"
  postalCode?: string;
  addressLink?: string;
  // Publish the street address? Defaults to true, or to FALSE when mobileVet
  // is true (a mobile/home-based business usually works from a private home).
  // When false, getSiteInfo() drops address, addressLink and mapEmbedLink, so
  // no component, page or schema node can leak it; city/ZIP stay.
  // Confirm with the client at intake — never publish a home address by default.
  showStreetAddress?: boolean;
  mobileVet?: boolean;
  serviceAreaOfCoverage?: string; // comma-separated cities; becomes schema areaServed
  // Primary booking action — every "book" CTA (header button, service pages'
  // closing block, CTA bands) reads these instead of hard-coding a route.
  bookingUrl?: string;
  bookingLabel?: string;
  businessDescription?: string; // one or two plain sentences for the schema Business node
  // Machine-readable hours for schema (hours above is display HTML), e.g.
  // [{ dayOfWeek: ["Monday","Tuesday"], opens: "08:00", closes: "18:00" }]
  openingHoursSpecification?: { dayOfWeek: string[]; opens: string; closes: string }[];
  hours?: string; // rich text/HTML — formatted hours table, not a plain string
  afterHours?: string; // rich text/HTML
  mapEmbedLink?: string;
  googleReviewsLink?: string;
  facebookReviewsLink?: string;
  yelpReviewLink?: string;
  googleRating?: number; // static fallback shown until googleWidgetId is configured
  googleReviewCount?: number;
  logoColor?: string; // asset path
  logoWhite?: string; // asset path
  footerAbout?: string; // ~160-char practice blurb, Footer's About Us column
  cityState?: string; // "[CITY, ST]" display string
  googleWidgetId?: string;
  // UserWay accessibility-widget account id. Optional override only — leave
  // unset to use the agency's own company-wide account (E6izlREqK3, baked
  // into AccessibilityWidget.astro as the default); set this only if a
  // specific client needs their own separate UserWay account.
  userwayAccountId?: string;
  url?: string; // site's canonical origin, e.g. "https://example.com" — the SINGLE
  // place the domain is configured. astro.config.mjs imports this file directly
  // and sets Astro's `site` from this field, so canonical URLs, OG/Twitter tags,
  // and the sitemap all derive from it automatically — never hard-code the
  // domain anywhere else. MUST be the real production domain (no trailing
  // slash) before launch, or canonical/sitemap URLs will point at the
  // placeholder below.
  // Schema.org @type for the site-wide Business node (see Skeleton-Build-Spec.md
  // §9/§14 item 8). Set it from intake — defaults to "VeterinaryCare", but a
  // non-clinic client (trainer, groomer, boarding) is NOT VeterinaryCare:
  // use e.g. ["LocalBusiness", "ProfessionalService"]. A mobile business
  // also sets mobileVet + serviceAreaOfCoverage (→ areaServed).
  businessSchemaType?: string | string[];
}

// Placeholder example data — replace during client intake. Kept non-empty
// so components/pages have something real to render while the skeleton is
// being built and reviewed.
export const siteInfo: SiteInfo = {
  // From the live Webflow site (www.renuvacenters.com) — footer and contact page.
  practiceName: "Renuva Back & Pain Centers",
  // QA 2026-12-07: the generic fallback said "compassionate veterinary care"; same copy as the home page description.
  defaultDescription:
    'Did You Search for "Pain Relief Near Me"? We\'ve Got You Covered. Renuva Back And Pain Centers Has Quality Back Pain Relief in Overland Park. Call Us Today!',
  phoneNumber: "(913) 416-1899", // live tel: links dial this number directly (CallRail swap.js swaps it per visitor)
  // The navbar's mobile "Call us" button links tel:(407)862-6892 (a Florida number, template leftover); dial the practice instead.
  ownNumberAliases: ["+14078626892"],
  email: "info@renuvacenters.com",
  address: "4400 College Blvd., #100",
  addressLine2: "Overland Park, KS 66211",
  addressLocality: "Overland Park",
  addressRegion: "KS",
  postalCode: "66211",
  addressLink: "https://goo.gl/maps/QpjUwu179QTtSSP16",
  mobileVet: false,
  showStreetAddress: true,
  serviceAreaOfCoverage: "Overland Park",
  bookingUrl: "/contact-us",
  bookingLabel: "Contact Us",
  cityState: "Overland Park, KS",
  businessSchemaType: ["LocalBusiness", "MedicalBusiness"],
  businessDescription: "Renuva Back & Pain Centers offers non-surgical pain relief in Overland Park, Kansas.",
  hours: "<p>MON -FRI: 8:00 - 5:00*<br>FRI - SUN: Closed<br>*Closed 12:00 noon to 1:00 pm</p>",
  openingHoursSpecification: [
    { dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "17:00" },
  ],
  mapEmbedLink: "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d12415.176664787763!2d-94.6363989!3d38.9286819!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x5799afd2895565b5!2sRenuva%20Back%20and%20Pain%20Centers!5e0!3m2!1sen!2sgt!4v1623528862174!5m2!1sen!2sgt",
  googleReviewsLink: "https://search.google.com/local/writereview?placeid=ChIJx2W4RyrqwIcRtWVVidKvmVc",
  facebookReviewsLink: "https://www.facebook.com/RenuvaOverlandPark/reviews/?ref=page_internal",
  footerAbout: "Renuva Back & Pain Centers offers non-surgical pain relief in Overland Park, Kansas.",
  googleWidgetId: "ChIJx2W4RyrqwIcRtWVVidKvmVc",
  url: "https://www.renuvacenters.com",
  logoColor: "/images/site/60c5153bdb5df64f76e13f89_renuva-logo.png",
};
