# Usage Examples

This document provides practical examples of how to use the Printify MCP Server with AI agents like Manus.

## Table of Contents

- [Basic Workflows](#basic-workflows)
- [Product Creation](#product-creation)
- [Order Management](#order-management)
- [Advanced Scenarios](#advanced-scenarios)

---

## Basic Workflows

### 1. List Available Shops

**User Request:**
> "Show me all my Printify shops"

**Agent Actions:**
1. Call `get_shops` tool
2. Display shop information

**Expected Response:**
```json
[
  {
    "id": 12345,
    "title": "My Awesome Store",
    "sales_channel": "Etsy"
  }
]
```

---

### 2. Browse Product Catalog

**User Request:**
> "What types of products can I create?"

**Agent Actions:**
1. Call `get_blueprints` tool
2. Parse and summarize available product types

**Response includes:**
- T-shirts
- Hoodies
- Mugs
- Phone cases
- Posters
- And many more...

---

## Product Creation

### Example 1: Create a Simple T-Shirt

**User Request:**
> "Create a black t-shirt with my logo on the front"

**Agent Workflow:**

**Step 1: Get shop ID**
```
Tool: get_shops
Result: shop_id = 12345
```

**Step 2: Upload the logo**
```
Tool: upload_image
Input: {
  "file_name": "logo.png",
  "url": "https://example.com/logo.png"
}
Result: image_id = "abc123xyz"
```

**Step 3: Find t-shirt blueprint**
```
Tool: get_blueprints
Search for: "t-shirt" or "unisex"
Result: blueprint_id = 5
```

**Step 4: Choose print provider**
```
Tool: get_blueprint_print_providers
Input: { "blueprint_id": 5 }
Result: Select print_provider_id = 99 (e.g., "Monster Digital")
```

**Step 5: Get available variants**
```
Tool: get_blueprint_variants
Input: {
  "blueprint_id": 5,
  "print_provider_id": 99
}
Result: List of sizes (S, M, L, XL) and colors
```

**Step 6: Create the product**
```
Tool: create_product
Input: {
  "shop_id": 12345,
  "title": "Custom Logo T-Shirt",
  "description": "High-quality t-shirt with custom logo",
  "blueprint_id": 5,
  "print_provider_id": 99,
  "variants": [
    {
      "id": 17887,  // Black, Size M
      "price": 2500,  // $25.00 in cents
      "is_enabled": true
    },
    {
      "id": 17888,  // Black, Size L
      "price": 2500,
      "is_enabled": true
    }
  ],
  "print_areas": [
    {
      "variant_ids": [17887, 17888],
      "placeholders": [
        {
          "position": "front",
          "images": [
            {
              "id": "abc123xyz",
              "x": 0.5,
              "y": 0.5,
              "scale": 1.0,
              "angle": 0
            }
          ]
        }
      ]
    }
  ]
}
Result: product_id = "5d123abc456"
```

**Step 7: Publish to Etsy**
```
Tool: publish_product
Input: {
  "shop_id": 12345,
  "product_id": "5d123abc456",
  "title": true,
  "description": true,
  "images": true,
  "variants": true,
  "tags": true
}
Result: Product published successfully
```

---

### Example 2: Create Multiple Products at Once

**User Request:**
> "Create t-shirts, mugs, and hoodies with my logo"

**Agent Workflow:**

1. **Get shop and upload image** (same as above)

2. **For each product type:**
   - Get blueprint for that type
   - Get print providers
   - Get variants
   - Create product with logo placement
   - Publish to sales channel

3. **Summary:**
   - 3 products created
   - All published to Etsy
   - Links provided to user

---

## Order Management

### Example 1: Submit a Simple Order

**User Request:**
> "Order 2 of product XYZ123 and ship to John Doe in New York"

**Agent Workflow:**

**Step 1: Get shop ID**
```
Tool: get_shops
Result: shop_id = 12345
```

**Step 2: Create order**
```
Tool: create_order
Input: {
  "shop_id": 12345,
  "external_id": "ORDER-2024-001",
  "line_items": [
    {
      "product_id": "XYZ123",
      "quantity": 2
    }
  ],
  "shipping_method": 1,  // Standard shipping
  "address_to": {
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "phone": "555-1234",
    "address1": "123 Main St",
    "city": "New York",
    "region": "NY",
    "zip": "10001",
    "country": "US"
  }
}
Result: Order created with ID "ORD123456"
```

---

### Example 2: Bulk Order Processing

**User Request:**
> "Process these 10 orders from my CSV file"

**Agent Workflow:**

1. Parse CSV file with order details
2. For each order:
   - Extract customer info and line items
   - Call `create_order` with appropriate data
   - Log success/failure
3. Provide summary report

---

## Advanced Scenarios

### Scenario 1: Product Variant Optimization

**User Request:**
> "Which t-shirt sizes sell best? Create products with only those sizes."

**Agent Workflow:**

1. **Get historical orders**
```
Tool: get_orders
Input: {
  "shop_id": 12345,
  "status": "fulfilled"
}
```

2. **Analyze variant sales**
   - Parse order data
   - Count sales by variant (size)
   - Identify top performers

3. **Create optimized product**
   - Only include best-selling sizes
   - Adjust pricing based on demand

---

### Scenario 2: Design Testing

**User Request:**
> "Create 3 versions of this t-shirt with different design placements"

**Agent Workflow:**

1. Upload the design image once
2. Create 3 products with different placements:
   - **Version A**: Front center
   - **Version B**: Front left chest
   - **Version C**: Back center
3. Publish all three
4. Track which performs best

---

### Scenario 3: Seasonal Product Updates

**User Request:**
> "Update all my products with a holiday design"

**Agent Workflow:**

1. **Get all products**
```
Tool: get_products
Input: { "shop_id": 12345 }
```

2. **Upload holiday design**
```
Tool: upload_image
```

3. **For each product:**
   - Get product details
   - Update with new design
   - Republish

---

## Tool Combinations

### Common Tool Chains

**Product Discovery:**
```
get_blueprints → get_blueprint → get_blueprint_print_providers → get_blueprint_variants
```

**Product Creation:**
```
get_shops → upload_image → create_product → publish_product
```

**Order Fulfillment:**
```
get_shops → get_products → create_order
```

---

## Error Handling Examples

### Example 1: Invalid Blueprint ID

**Input:**
```
Tool: get_blueprint
Input: { "blueprint_id": 99999 }
```

**Response:**
```
Error: Blueprint not found (404)
```

**Agent Recovery:**
- Call `get_blueprints` to get valid IDs
- Retry with correct ID

---

### Example 2: Rate Limit Exceeded

**Response:**
```
Error: Too Many Requests (429)
```

**Agent Recovery:**
- Wait 60 seconds
- Retry request
- Implement exponential backoff

---

## Best Practices

### 1. Caching

Cache frequently accessed data:
- Blueprints (change rarely)
- Print providers (change rarely)
- Shop information

### 2. Batch Operations

When creating multiple products:
- Upload all images first
- Create products in sequence
- Handle errors gracefully

### 3. Validation

Before creating products:
- Verify shop exists
- Confirm blueprint and print provider compatibility
- Validate variant IDs
- Check image upload success

### 4. User Feedback

Provide progress updates:
- "Uploading your design..."
- "Creating product..."
- "Publishing to Etsy..."
- "Done! Here's your product link."

---

## Testing

### Manual Testing

Use the MCP inspector or test client:

```bash
# Start server
npm run dev

# In another terminal, use MCP test client
# Send tool calls and verify responses
```

### Automated Testing

Create test scripts that:
1. Call tools with known inputs
2. Verify expected outputs
3. Test error conditions

---

## Troubleshooting Common Issues

### Issue: Product creation fails

**Possible causes:**
- Invalid variant IDs
- Image not uploaded
- Incorrect print area coordinates

**Solution:**
- Verify all IDs from API responses
- Ensure image upload succeeded
- Check print area placement values (0-1 range)

### Issue: Publishing fails

**Possible causes:**
- Sales channel not connected
- Missing required fields
- Product already published

**Solution:**
- Verify shop has connected sales channel
- Ensure all required fields are provided
- Check if product is already live

---

## Additional Resources

- [Printify API Documentation](https://developers.printify.com/)
- [MCP Protocol Specification](https://modelcontextprotocol.io/)
- [Example Projects](https://github.com/modelcontextprotocol)

---

## Contributing Examples

Have a great use case? Submit a pull request with your example!

