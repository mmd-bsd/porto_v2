# SEO Launch Checklist

## 1. Deploy

- Merge the SEO branch to `main` after the owner approves the push.
- Confirm Cloudflare finishes the Workers build for `www.baghersad.ir`.

## 2. Cloudflare settings

- SSL/TLS → Edge Certificates → **Always Use HTTPS**: On.
- Rules → Redirect Rules → create a rule:
  - When: `http.host eq "baghersad.ir"`
  - Then: Dynamic redirect, expression
    `concat("https://www.baghersad.ir", http.request.uri.path)`, status `301`.
- Optional: disable **Block AI bots** if visibility in ChatGPT/Claude/Perplexity answers is
  wanted. Cloudflare's managed robots.txt otherwise blocks those crawlers before this
  repo's `public/robots.txt`.
- Optional: enable **Crawler Hints / IndexNow**.

Verify:

```bash
curl -sI http://www.baghersad.ir | grep -iE "^(HTTP|location)"
# Expect: 301 and location: https://www.baghersad.ir/

curl -sI https://baghersad.ir | grep -iE "^(HTTP|location)"
# Expect: 301 to https://www.baghersad.ir/
```

## 3. Google Search Console

1. Open `https://search.google.com/search-console`.
2. Add property → **Domain** → `baghersad.ir`.
3. Copy the TXT value.
4. Cloudflare → DNS → add a `TXT` record: name `@`, content = the copied value.
5. Verify in Search Console (DNS can take a few minutes).
6. Sitemaps → submit `https://www.baghersad.ir/sitemap.xml`.
7. URL Inspection → `https://www.baghersad.ir/` → **Request indexing**.

A Domain property covers both `baghersad.ir` and `www.baghersad.ir`, so no meta tag is
needed.

## 4. Bing Webmaster Tools

1. Open `https://www.bing.com/webmasters`.
2. Add site → **Import from Google Search Console** (fastest) or verify with a DNS TXT
   record.
3. Submit `https://www.baghersad.ir/sitemap.xml`.
4. Enable IndexNow if prompted.

## 5. Post-deploy verification

```bash
curl -s https://www.baghersad.ir/ | grep -c "Mohammad Baghersad"
# Expect: > 0

curl -s https://www.baghersad.ir/ | grep -o "محمد باقرصاد" | head -1
# Expect: محمد باقرصاد

curl -s https://www.baghersad.ir/ | grep -o "University of Tehran" | head -1
# Expect: University of Tehran
```

- Schema Markup Validator: `https://validator.schema.org/`
- Rich Results Test: `https://search.google.com/test/rich-results`
- PageSpeed Insights: `https://pagespeed.web.dev/`
- In Search Console → URL Inspection → View crawled page → HTML, confirm the name and
  projects appear without relying on JavaScript.

## 6. Off-page entity signals (manual)

- [ ] GitHub profile `mmd-bsd`: Website field = `https://www.baghersad.ir`.
- [ ] GitHub profile README: include “Mohammad Baghersad (محمد باقرصاد)” and the site link.
- [ ] LinkedIn profile: Contact info → Website = `https://www.baghersad.ir`.
- [ ] LinkedIn headline mentions robotics / embedded systems / mechatronics.
- [ ] Telegram bio or channel description links to the site.
- [ ] ORCID / Google Scholar profiles (if any): add the site and the Persian name.
- [ ] University / lab profile pages: link to the site.
- [ ] Email signature includes `https://www.baghersad.ir`.
- [ ] CV PDF includes the site URL and the Persian name.
- [ ] No purchased or reciprocal link schemes.

## 7. Monitoring

- Week 1: confirm the homepage is indexed and the sitemap is “Success”.
- Weeks 2–4: track `Mohammad Baghersad` and `محمد باقرصاد`.
- Weeks 6–8: track `baghersad` and `باقرصاد`. These are shared surnames; if there is no
  movement, revisit the “metadata-only Persian” decision and consider a visible Persian
  name line or a full `/fa` page.
