import { AppDataSource } from "../database/data-source.js";
import { MenuEntity } from "../database/entities/menu.entity.js";
import { OfferEntity } from "../database/entities/offer.entity.js";
import { executeSearchMenu, type SearchMenuResult } from "../ai/search-menu.tool.js";
import type { SearchMenuArgs } from "../validation/schemas.js";

export class MenuService {
  private readonly menuRepo = AppDataSource.getRepository(MenuEntity);
  private readonly offerRepo = AppDataSource.getRepository(OfferEntity);

  async getCurrentMenu(restaurantId = "demo-restaurant") {
    return this.menuRepo.find({
      where: { restaurantId },
      order: { category: "ASC", name: "ASC" }
    });
  }

  async getActiveOffers(restaurantId = "demo-restaurant") {
    const now = new Date();
    return this.offerRepo.find({
      where: { restaurantId, isActive: true }
    }).then((offers) =>
      offers.filter((offer) => offer.startsAt <= now && offer.endsAt >= now)
    );
  }

  async searchMenu(args: SearchMenuArgs, restaurantId = "demo-restaurant"): Promise<SearchMenuResult> {
    const [menu, offers] = await Promise.all([
      this.getCurrentMenu(restaurantId),
      this.getActiveOffers(restaurantId)
    ]);

    return executeSearchMenu(args, menu, offers);
  }
}
