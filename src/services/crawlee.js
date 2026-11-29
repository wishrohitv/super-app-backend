import { CheerioCrawler, Dataset, Configuration } from "crawlee";

// Prevent Crawlee from persisting local storage across scheduled runs if stateless
const config = new Configuration({ persistStorage: false });

const urlsToTrack = [

];

const crawler = new CheerioCrawler({
  maxRequestsPerCrawl: 100,
  maxConcurrency: 5,

  async requestHandler({ request, $, log }) {
    log.info(`Scraping: ${request.url}`);

    // 1. Extract JSON-LD
    let product = null;

    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const data = JSON.parse($(el).html());

        const findProduct = (obj) => {
          if (!obj || typeof obj !== "object") return null;

          if (
            obj["@type"] === "Product" ||
            (Array.isArray(obj["@type"]) && obj["@type"].includes("Product"))
          ) {
            return obj;
          }

          if (Array.isArray(obj)) {
            for (const item of obj) {
              const found = findProduct(item);
              if (found) return found;
            }
          }

          if (obj["@graph"]) {
            return findProduct(obj["@graph"]);
          }

          return null;
        };

        product ||= findProduct(data);
      } catch {
        // Ignore malformed JSON-LD
      }
    });

    // 2. Extract product information
    const result = {
      url: request.url,
      title: product?.name || $("h1").first().text().trim(),
      description: product?.description || null,
      image: product?.image || null,
      sku: product?.sku || null,
      brand: product?.brand?.name || product?.brand || null,
      price: product?.offers?.price || null,
      currency: product?.offers?.priceCurrency || null,
      availability: product?.offers?.availability || null,
      rating: product?.aggregateRating?.ratingValue || null,
      reviewCount: product?.aggregateRating?.reviewCount || null,
    };

    await Dataset.pushData(result);

    log.info(`Extracted: ${result.title}`);
  },
});

(async () => {
  // Run the crawler and wait for it to finish.
  await crawler.run(urlsToTrack);

  // Export results to compare against your database/previous run
  const { items } = await Dataset.getData();
  console.log("Price Check Complete:", items);
})();
