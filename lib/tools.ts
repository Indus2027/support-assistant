import { z } from "zod";

const orderInput = z.object({
  orderId: z.string().regex(/^KG-\d{4}$/),
});

const productInput = z.object({
  productName: z.string().trim().min(1).max(100),
});

export const tools = [
  {
    type: "function" as const,
    name: "get_order_status",
    description:
      "Look up an order by its number. Use when a customer asks about order delivery or status.",
    parameters: {
      type: "object",
      properties: {
        orderId: {
          type: "string",
          description: "Order number, such as KG-1001",
        },
      },
      required: ["orderId"],
    },
  },
  {
    type: "function" as const,
    name: "get_product_price",
    description:
      "Look up the price of a specific product. Use when a customer asks for a product's price or cost.",
    parameters: {
      type: "object",
      properties: {
        productName: {
          type: "string",
          description: "Product name, such as mobile or Windows laptop",
        },
      },
      required: ["productName"],
    },
  },
];

const orders: Record<string, { status: string; arrives: string }> = {
  "KG-1001": { status: "shipped", arrives: "Tuesday" },
  "KG-1002": { status: "processing", arrives: "Friday" },
};

const products: Record<string, { price: number; currency: string }> = {
  mobile: { price: 25000, currency: "PKR" },
  "windows laptop": { price: 85000, currency: "PKR" },
  "bluetooth headphones": { price: 5000, currency: "PKR" },
};

export async function runTool(name: string, args: unknown) {
  if (name === "get_order_status") {
    const parsed = orderInput.safeParse(args);

    if (!parsed.success) {
      return { error: "Please provide a valid order number, such as KG-1001." };
    }

    return (
      orders[parsed.data.orderId] ?? {
        error: "Order not found.",
      }
    );
  }

  if (name === "get_product_price") {
    const parsed = productInput.safeParse(args);

    if (!parsed.success) {
      return { error: "Please provide a valid product name." };
    }

    const productName = parsed.data.productName.toLowerCase();
    const product = products[productName];

    if (!product) {
      return { error: "Product not found. We do not have a price for this product." };
    }

    return {
      productName: parsed.data.productName,
      price: product.price,
      currency: product.currency,
    };
  }

  return { error: `Unknown tool: ${name}` };
}
