// Product-id sets per storefront section.
// The products ARE categorized in the Wix backend, but Catalog V3's category
// search filter is not reliably filtering on this catalog, so we split the
// full product list by id here. (Owner-added products would need adding to the
// relevant set below, or the category filter re-enabled once it indexes.)
export const GIFT_SHOP_IDS = new Set<string>([
  "6aa232d8-66c0-464e-b28e-79695b509457", // Handcrafted Kiddush Cup
  "6e349fb0-44d6-49c5-bb43-8500ee433621", // Shabbat Candlesticks (Pair)
  "7756976b-84e9-4323-8ab0-bc76f698f01c", // Havdalah Spice Box Set
  "41e269ca-c86e-479b-a689-6c9b108d9e81", // Children's Aleph-Bet Picture Book
  "39216b2f-43de-4d6e-8469-04f64e976dae", // Handwoven Wool Tallit
]);

export const WAYS_TO_GIVE_IDS = new Set<string>([
  "3cd95299-466e-43a9-8562-758c0d056d10", // General Tzedakah Donation
  "f1645274-1aa8-433b-9753-bae303575aa3", // Kiddush Lunch Sponsorship
  "a13ccd84-110c-49eb-a177-4dafb40c7b4a", // Yahrzeit Memorial Wall Plaque
  "9081f933-7a35-4644-86bd-ae3dbddfd70f", // Tribute Gift (In Honor / In Memory)
]);
