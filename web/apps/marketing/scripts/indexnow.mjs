// Tells Bing and other IndexNow search engines about new or changed pages. Google doesn't use IndexNow.
// Run after a deploy:  node scripts/indexnow.mjs where-to-stay-addis-ababa   (one or more guide slugs)
//                      node scripts/indexnow.mjs --all                       (every URL in the live sitemap)
// Add --dry-run to print the URLs without sending them.
const host = "www.tankua.co";
const key = "7ad9bfdfea3774acf347c6d45fd736df"; // Public by design: it must match public/<key>.txt.

const args = process.argv.slice(2);
const slugs = args.filter((arg) => !arg.startsWith("--"));
if (!slugs.length && !args.includes("--all")) {
  console.error("Give one or more guide slugs, or --all.");
  process.exit(1);
}

const sitemap = await fetch(`https://${host}/sitemap.xml`);
if (!sitemap.ok) throw new Error(`Sitemap returned ${sitemap.status}`);
const live = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const urlList = args.includes("--all") ? live : slugs.map((slug) => `https://${host}/guides/${slug}`);

const missing = urlList.filter((url) => !live.includes(url));
if (missing.length) throw new Error(`Not in the live sitemap yet:\n${missing.join("\n")}`);

console.log(urlList.join("\n"));
if (!args.includes("--dry-run")) {
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
  });
  console.log(`IndexNow: ${response.status} ${response.statusText} for ${urlList.length} URLs`);
  if (!response.ok) process.exitCode = 1;
}
