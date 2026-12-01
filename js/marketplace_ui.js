// Moaath Arena — Marketplace UI v1.6.1 (Server-Authoritative Trading)
(function (global) {
  "use strict";

  const MarketplaceUI = {
    async listMarket() {
      return global.MoaathForgeHub.apiGet("/api/market/listings");
    },
    async createListing(payload) {
      return global.MoaathForgeHub.apiPost("/api/market/list", payload, { idempotent: true });
    },
    async buyListing(listingId) {
      return global.MoaathForgeHub.apiPost("/api/market/buy", { listing_id: listingId }, { idempotent: true });
    },
    async cancelListing(listingId) {
      return global.MoaathForgeHub.apiPost("/api/market/cancel", { listing_id: listingId }, { idempotent: true });
    }
  };

  global.MoaathMarketplaceUI = MarketplaceUI;
})(typeof window !== "undefined" ? window : globalThis);
