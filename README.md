# Ginspicon Communications Limited — Website

Static multi-page marketing site (plain HTML, CSS and vanilla JavaScript). No build step or server required.

Preview: https://deleg15.github.io/ginspicon-website/

## Pages
- index.html — Home
- services.html — Six services in depth
- work.html — Portfolio with category filters and lightbox
- insights.html — Insights index
- insights/*.html — Articles
- packages.html — Engagement packages and comparison table
- about.html — About, mission, vision, process, values, industries
- faq.html — Frequently asked questions
- contact.html — Contact details, WhatsApp, form, Lagos map
- 404.html — Not-found page

## Business email
The live address is ginspicon@gmail.com. The planned address is info@ginspicon.com (Zoho, being set up).
When it is ready, change BUSINESS_EMAIL in assets/js/config.js (one line). Then update the static
fallbacks: the contact form action in contact.html and the JSON-LD email fields.

## Contact form
The form posts to FormSubmit (https://formsubmit.co) and falls back to a mailto link if that fails.
FormSubmit sends a one-time activation email to the receiving inbox on the first submission.

## Testimonials
assets/js/testimonials.js holds window.GINSPICON_TESTIMONIALS. The section stays hidden while the array is empty.
