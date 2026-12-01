// Moaath Arena — Marketplace UI (Server-Authoritative Trading)
(function (global) {
  "use strict";
  const MarketplaceUI = {
    async listMarket() { return global.MoaathForgeHub.apiGet("/api/market/listings"); },
    async createListing(itemId, price) { return global.MoaathForgeHub.apiPost("/api/market/list", { itemId, price }); },
    async buyListing(listingId) { return global.MoaathForgeHub.apiPost("/api/market/buy", { listingId }); }
  };
  global.MoaathMarketplaceUI = MarketplaceUI;
})(typeof window !== "undefined" ? window : globalThis);
