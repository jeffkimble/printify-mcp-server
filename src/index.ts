#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import axios, { AxiosInstance } from "axios";
import * as dotenv from "dotenv";

dotenv.config();

const PRINTIFY_API_BASE_URL = "https://api.printify.com/v1";
const PRINTIFY_API_TOKEN = process.env.PRINTIFY_API_TOKEN;

if (!PRINTIFY_API_TOKEN) {
  console.error("Error: PRINTIFY_API_TOKEN environment variable is required");
  process.exit(1);
}

// Create axios instance with default configuration
const printifyClient: AxiosInstance = axios.create({
  baseURL: PRINTIFY_API_BASE_URL,
  headers: {
    Authorization: `Bearer ${PRINTIFY_API_TOKEN}`,
    "Content-Type": "application/json",
    "User-Agent": "Printify-MCP-Server/1.0",
  },
});

// Define MCP tools
const tools: Tool[] = [
  {
    name: "get_shops",
    description: "Retrieve a list of all shops connected to the Printify account",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_blueprints",
    description: "Retrieve a list of all available product blueprints (product types like t-shirts, mugs, etc.)",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_blueprint",
    description: "Retrieve details of a specific blueprint by ID",
    inputSchema: {
      type: "object",
      properties: {
        blueprint_id: {
          type: "number",
          description: "The ID of the blueprint to retrieve",
        },
      },
      required: ["blueprint_id"],
    },
  },
  {
    name: "get_print_providers",
    description: "Retrieve a list of all available print providers",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_blueprint_print_providers",
    description: "Retrieve a list of print providers that fulfill a specific blueprint",
    inputSchema: {
      type: "object",
      properties: {
        blueprint_id: {
          type: "number",
          description: "The ID of the blueprint",
        },
      },
      required: ["blueprint_id"],
    },
  },
  {
    name: "get_blueprint_variants",
    description: "Retrieve variants (sizes, colors) for a blueprint from a specific print provider",
    inputSchema: {
      type: "object",
      properties: {
        blueprint_id: {
          type: "number",
          description: "The ID of the blueprint",
        },
        print_provider_id: {
          type: "number",
          description: "The ID of the print provider",
        },
      },
      required: ["blueprint_id", "print_provider_id"],
    },
  },
  {
    name: "upload_image",
    description: "Upload an image to Printify from a URL or base64 encoded content",
    inputSchema: {
      type: "object",
      properties: {
        file_name: {
          type: "string",
          description: "Name of the file",
        },
        url: {
          type: "string",
          description: "URL of the image to upload (use this OR contents, not both)",
        },
        contents: {
          type: "string",
          description: "Base64 encoded image content (use this OR url, not both)",
        },
      },
      required: ["file_name"],
    },
  },
  {
    name: "get_products",
    description: "Retrieve a list of all products in a shop",
    inputSchema: {
      type: "object",
      properties: {
        shop_id: {
          type: "number",
          description: "The ID of the shop",
        },
      },
      required: ["shop_id"],
    },
  },
  {
    name: "get_product",
    description: "Retrieve details of a specific product",
    inputSchema: {
      type: "object",
      properties: {
        shop_id: {
          type: "number",
          description: "The ID of the shop",
        },
        product_id: {
          type: "string",
          description: "The ID of the product",
        },
      },
      required: ["shop_id", "product_id"],
    },
  },
  {
    name: "create_product",
    description: "Create a new product in a shop with design and variants",
    inputSchema: {
      type: "object",
      properties: {
        shop_id: {
          type: "number",
          description: "The ID of the shop",
        },
        title: {
          type: "string",
          description: "Product title",
        },
        description: {
          type: "string",
          description: "Product description",
        },
        blueprint_id: {
          type: "number",
          description: "The blueprint ID (product type)",
        },
        print_provider_id: {
          type: "number",
          description: "The print provider ID",
        },
        variants: {
          type: "array",
          description: "Array of variant objects with id, price, and is_enabled",
          items: {
            type: "object",
          },
        },
        print_areas: {
          type: "array",
          description: "Array of print area objects defining where designs are placed",
          items: {
            type: "object",
          },
        },
      },
      required: ["shop_id", "title", "blueprint_id", "print_provider_id", "variants", "print_areas"],
    },
  },
  {
    name: "publish_product",
    description: "Publish a product to the connected sales channel (e.g., Etsy, Shopify)",
    inputSchema: {
      type: "object",
      properties: {
        shop_id: {
          type: "number",
          description: "The ID of the shop",
        },
        product_id: {
          type: "string",
          description: "The ID of the product to publish",
        },
        title: {
          type: "boolean",
          description: "Whether to publish the title",
        },
        description: {
          type: "boolean",
          description: "Whether to publish the description",
        },
        images: {
          type: "boolean",
          description: "Whether to publish the images",
        },
        variants: {
          type: "boolean",
          description: "Whether to publish the variants",
        },
        tags: {
          type: "boolean",
          description: "Whether to publish the tags",
        },
      },
      required: ["shop_id", "product_id"],
    },
  },
  {
    name: "get_orders",
    description: "Retrieve a list of orders from a shop",
    inputSchema: {
      type: "object",
      properties: {
        shop_id: {
          type: "number",
          description: "The ID of the shop",
        },
        limit: {
          type: "number",
          description: "Number of orders to retrieve per page",
        },
        page: {
          type: "number",
          description: "Page number",
        },
        status: {
          type: "string",
          description: "Filter by order status",
        },
      },
      required: ["shop_id"],
    },
  },
  {
    name: "create_order",
    description: "Submit a new order for existing products",
    inputSchema: {
      type: "object",
      properties: {
        shop_id: {
          type: "number",
          description: "The ID of the shop",
        },
        external_id: {
          type: "string",
          description: "External order ID for reference",
        },
        line_items: {
          type: "array",
          description: "Array of line items with product_id and quantity",
          items: {
            type: "object",
          },
        },
        shipping_method: {
          type: "number",
          description: "Shipping method: 1=standard, 2=express, 3=printify_express, 4=economy",
        },
        address_to: {
          type: "object",
          description: "Shipping address object with first_name, last_name, address1, city, country, zip, etc.",
        },
      },
      required: ["shop_id", "external_id", "line_items", "shipping_method", "address_to"],
    },
  },
];

// Create MCP server
const server = new Server(
  {
    name: "printify-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle list tools request
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools,
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "get_shops": {
        const response = await printifyClient.get("/shops.json");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "get_blueprints": {
        const response = await printifyClient.get("/catalog/blueprints.json");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "get_blueprint": {
        const { blueprint_id } = args as { blueprint_id: number };
        const response = await printifyClient.get(`/catalog/blueprints/${blueprint_id}.json`);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "get_print_providers": {
        const response = await printifyClient.get("/catalog/print_providers.json");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "get_blueprint_print_providers": {
        const { blueprint_id } = args as { blueprint_id: number };
        const response = await printifyClient.get(
          `/catalog/blueprints/${blueprint_id}/print_providers.json`
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "get_blueprint_variants": {
        const { blueprint_id, print_provider_id } = args as {
          blueprint_id: number;
          print_provider_id: number;
        };
        const response = await printifyClient.get(
          `/catalog/blueprints/${blueprint_id}/print_providers/${print_provider_id}/variants.json`
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "upload_image": {
        const { file_name, url, contents } = args as {
          file_name: string;
          url?: string;
          contents?: string;
        };
        const payload: any = { file_name };
        if (url) payload.url = url;
        if (contents) payload.contents = contents;

        const response = await printifyClient.post("/uploads/images.json", payload);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "get_products": {
        const { shop_id } = args as { shop_id: number };
        const response = await printifyClient.get(`/shops/${shop_id}/products.json`);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "get_product": {
        const { shop_id, product_id } = args as { shop_id: number; product_id: string };
        const response = await printifyClient.get(`/shops/${shop_id}/products/${product_id}.json`);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "create_product": {
        const { shop_id, ...productData } = args as any;
        const response = await printifyClient.post(`/shops/${shop_id}/products.json`, productData);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "publish_product": {
        const { shop_id, product_id, ...publishData } = args as any;
        const response = await printifyClient.post(
          `/shops/${shop_id}/products/${product_id}/publish.json`,
          publishData
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "get_orders": {
        const { shop_id, limit, page, status } = args as any;
        const params = new URLSearchParams();
        if (limit) params.append("limit", limit.toString());
        if (page) params.append("page", page.toString());
        if (status) params.append("status", status);

        const response = await printifyClient.get(
          `/shops/${shop_id}/orders.json?${params.toString()}`
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case "create_order": {
        const { shop_id, ...orderData } = args as any;
        const response = await printifyClient.post(`/shops/${shop_id}/orders.json`, orderData);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.message || error.message || "An unknown error occurred";
    return {
      content: [
        {
          type: "text",
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Printify MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});

