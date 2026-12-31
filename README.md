# Mabank Cabin

This branch is a standalone site for 629 VZ County Road 2701 in Mabank, Texas. Deploy only the `mabank-cabin` branch as its own project. Keep it separate from the primary Smith Web Build site.

## Build

Use Node.js 22 or newer. No package installation is required.

```sh
node build.cjs
node --test checks.mjs
```

Publish the `dist` directory after building. The build combines the seven walkthrough files in `media`, verifies the video checksum and creates a single MP4. The site uses the production URL supplied by Netlify at build time. For another host set `LISTING_URL` to the public HTTPS URL with any subdirectory before building.

## Requests and updates

The guide is a fillable PDF. When Netlify detects the three forms, it stores submissions in the site's private Forms area. Otherwise buyers can download the guide directly and review requests in their text or email app before sending. For automatic form collection, enable form detection, redeploy, configure delivery notifications, and verify submissions before relying on it. There is no automated outbound marketing or CRM sync in this project.

Update the listing data in `listing.json`, review the page copy and PDF, rebuild and test before deploying. Keep personal buyer information, contracts, seller files, and credentials out of this repository.
