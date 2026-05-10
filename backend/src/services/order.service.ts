import { ApiError } from "../api/error-handler.js";
import { AppDataSource } from "../database/data-source.js";
import { ChatLogEntity } from "../database/entities/chat-log.entity.js";
import { MenuEntity } from "../database/entities/menu.entity.js";
import { OrderEntity, type OrderItem } from "../database/entities/order.entity.js";
import type { CartAdditionRequest } from "../validation/schemas.js";
import { In } from "typeorm";

export class OrderService {
  private readonly orderRepo = AppDataSource.getRepository(OrderEntity);
  private readonly menuRepo = AppDataSource.getRepository(MenuEntity);
  private readonly chatLogRepo = AppDataSource.getRepository(ChatLogEntity);

  async recordCartAddition(request: CartAdditionRequest) {
    const menuItems = await this.menuRepo.findBy({
      id: In(request.items.map((item) => item.menuItemId))
    });
    const items: OrderItem[] = [];
    const convertedMenuItemIds: string[] = [];

    for (const inputItem of request.items) {
      const menuItem = menuItems.find((item) => item.id === inputItem.menuItemId);
      if (!menuItem) {
        throw new ApiError(400, "MENU_ITEM_NOT_FOUND", "Cart item does not exist");
      }

      items.push({
        menuItemId: menuItem.id,
        name: menuItem.name,
        quantity: inputItem.quantity,
        unitPriceCents: menuItem.priceCents,
        sourceChatLogId: inputItem.sourceChatLogId
      });

      if (inputItem.sourceChatLogId) {
        const log = await this.chatLogRepo.findOneBy({ id: inputItem.sourceChatLogId });
        if (log && log.sessionId === request.sessionId) {
          const wasSuggested = log.suggestions.some((suggestion) => suggestion.menuItemId === menuItem.id);
          if (wasSuggested) {
            convertedMenuItemIds.push(menuItem.id);
            log.convertedMenuItemIds = [...new Set([...log.convertedMenuItemIds, menuItem.id])];
            await this.chatLogRepo.save(log);
          }
        }
      }
    }

    const order = this.orderRepo.create({
      customerId: request.customerId ?? null,
      sessionId: request.sessionId,
      restaurantId: "demo-restaurant",
      status: "cart",
      items,
      subtotalCents: items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0),
      currency: "USD"
    });

    const saved = await this.orderRepo.save(order);
    return { orderId: saved.id, convertedMenuItemIds };
  }
}
