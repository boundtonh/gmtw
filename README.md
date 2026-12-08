This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Projects (video library) — Pages CMS

"How it's made" videos for customers who purchased a piece live at `/projects` and are managed in [Pages CMS](https://app.pagescms.org) (config: `.pages.yml`).
These pages are **unlisted**: not in the site navigation, sitemap or Google results. Customers get there by direct link (copy it from the address bar, or use the green **Share this video** button on the page).
Each save in Pages CMS commits to GitHub and Vercel redeploys automatically (~2–3 minutes).

**Adding a project**
1. Pages CMS → **Projects** → **Add an entry**.
2. Fill in the title, date, thumbnail, video and details. The web address comes from the title.
3. Save. The project appears on the site after the next deploy.

**Video & thumbnail guidelines**
- Video: vertical MP4, **1080 × 1920**, H.264, ideally **under 50 MB** (about 60 seconds). Files over 100 MB will be rejected by GitHub.
- Thumbnail: vertical JPG/WebP, 1080 × 1440 or 1080 × 1920. It's shown in the grid (cropped to 3:4) and before the video plays.
- Captions (optional): a `.vtt` subtitles file — recommended if anyone speaks in the video.

**Hiding / removing**
- Turn off **Show on website** to hide a project without deleting it.
- The three `sample-…` entries are hidden on the live site and only appear when running locally. Delete them once real projects are added.

## Photo galleries — Pages CMS

Every page gallery (homepage, Live Edge, River, Ocean, each furniture type, and Table Bases) is editable in Pages CMS under **Gallery: …**. The photos are stored in `content/galleries/<page>.json`.

**Add a photo:** open the gallery, click **Add an entry**, upload the photo, write a short description, then save.
**Remove a photo:** delete its row, then save. The image file stays in the repo. Delete it from the **Media** tab if it isn't used anywhere else.
**Reorder:** drag rows. The first photo is shown first on the page.

**Photo guidelines**
- Landscape JPG or WebP, about **2000px wide**, and under ~1 MB. The site creates smaller sizes automatically.
- **Description (alt text)** is required. It helps Google and screen readers. Use the format `[wood] [style] [piece], [size]`, e.g. *Black walnut river dining table, 96 inches by 42 inches*. Don't write "photo" or "image".
- New uploads go to `public/media/galleries/<page>/`. Existing photos stay where they are, in `public/images/…`.
- **Table Bases** has three lists: Standard Black Iron, Premium Iron and Handcrafted Wood. Each base also needs a **name**, which is shown as its label.

Changes go live after Vercel redeploys (~2–3 minutes). A row saved without a photo is skipped rather than breaking the page.
