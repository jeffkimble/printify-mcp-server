# Printify MCP Server - Project Summary

## Overview

This project provides a complete **Model Context Protocol (MCP) server** implementation that exposes the **Printify API** for use by AI agents like Manus. The server acts as a bridge between AI agents and Printify's print-on-demand services, enabling automated product creation, order management, and e-commerce integration.

## What is MCP?

The Model Context Protocol (MCP) is a standardized protocol that allows AI agents to interact with external services through well-defined tools. MCP servers expose capabilities that agents can discover and use to accomplish tasks.

## What is Printify?

Printify is a print-on-demand platform that allows merchants to create and sell custom products (t-shirts, mugs, phone cases, etc.) without holding inventory. When a customer places an order, Printify handles manufacturing and shipping.

## Project Components

### 1. Core MCP Server (`src/index.ts`)

The main server implementation includes:

- **14 MCP tools** covering all major Printify API operations
- Secure authentication with Printify API tokens
- Comprehensive error handling
- TypeScript implementation for type safety
- Stdio transport for MCP communication

### 2. OpenAPI Specification (`printify-openapi.yaml`)

A complete OpenAPI 3.0 specification of the Printify API, including:

- All REST endpoints (Shops, Catalog, Products, Orders, Uploads, Webhooks)
- Request/response schemas
- Authentication configuration
- Compatible with Stainless SDK generation

### 3. Documentation

Comprehensive documentation covering:

- **README.md**: Installation, usage, and quick start guide
- **DEPLOYMENT.md**: Deployment instructions for multiple platforms
- **EXAMPLES.md**: Practical usage examples and workflows
- **LICENSE**: MIT license for open-source use

### 4. Configuration Files

- **package.json**: Dependencies and npm scripts
- **tsconfig.json**: TypeScript compiler configuration
- **.env.example**: Environment variable template
- **.gitignore**: Git ignore rules

## Key Features

### ✅ Complete API Coverage

The MCP server exposes tools for:

1. **Shop Management**
   - View connected shops

2. **Catalog Browsing**
   - List product blueprints (t-shirts, mugs, etc.)
   - Get blueprint details
   - Browse print providers
   - View product variants (sizes, colors)

3. **Image Management**
   - Upload designs from URL or base64

4. **Product Operations**
   - List products
   - Get product details
   - Create products with custom designs
   - Publish products to sales channels (Etsy, Shopify, etc.)

5. **Order Management**
   - List orders with filters
   - Create new orders

### ✅ Production-Ready

- TypeScript for type safety
- Comprehensive error handling
- Environment-based configuration
- Rate limit awareness
- Secure token management

### ✅ Easy Deployment

Deployment guides provided for:
- Stainless (recommended for MCP servers)
- Heroku
- Railway
- AWS Lambda
- Docker/Kubernetes
- Any Node.js hosting platform

### ✅ Developer-Friendly

- Clear code structure
- Extensive documentation
- Usage examples
- TypeScript definitions
- Easy local development

## Architecture

```
┌─────────────────┐
│   AI Agent      │
│   (e.g., Manus) │
└────────┬────────┘
         │ MCP Protocol (stdio)
         │
┌────────▼────────────────┐
│  Printify MCP Server    │
│  ┌──────────────────┐   │
│  │  Tool Registry   │   │
│  │  - get_shops     │   │
│  │  - create_product│   │
│  │  - upload_image  │   │
│  │  - etc...        │   │
│  └──────────────────┘   │
│  ┌──────────────────┐   │
│  │  Printify Client │   │
│  │  (Axios)         │   │
│  └──────────────────┘   │
└────────┬────────────────┘
         │ HTTPS REST API
         │
┌────────▼────────────────┐
│   Printify API          │
│   api.printify.com/v1   │
└─────────────────────────┘
```

## Use Cases

### 1. Automated Product Creation

**Scenario**: User wants to create merchandise with their logo

**Workflow**:
1. Agent uploads logo via `upload_image`
2. Agent browses catalog via `get_blueprints`
3. Agent creates products via `create_product`
4. Agent publishes to Etsy via `publish_product`

### 2. Order Fulfillment

**Scenario**: User receives orders from their website

**Workflow**:
1. Agent receives order webhook
2. Agent submits order via `create_order`
3. Printify handles manufacturing and shipping

### 3. Catalog Management

**Scenario**: User wants to update pricing across all products

**Workflow**:
1. Agent lists products via `get_products`
2. Agent updates each product with new pricing
3. Agent republishes products

## Technical Stack

- **Runtime**: Node.js 20+
- **Language**: TypeScript 5.3+
- **MCP SDK**: @modelcontextprotocol/sdk 0.5.0+
- **HTTP Client**: Axios 1.6+
- **Environment**: dotenv for configuration

## Security Considerations

- API tokens stored in environment variables
- Never committed to version control
- HTTPS for all API communications
- Token rotation recommended
- Scope-limited access tokens

## Rate Limits

The server respects Printify's API rate limits:

- **Global**: 600 requests/minute
- **Catalog**: 100 requests/minute
- **Publishing**: 200 requests/30 minutes

Agents should implement appropriate throttling.

## Getting Started

### Quick Start

```bash
# 1. Extract the project
tar -xzf printify-mcp-server.tar.gz
cd printify-mcp-server

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env and add your PRINTIFY_API_TOKEN

# 4. Build
npm run build

# 5. Run
npm start
```

### Connecting to Manus

Add to your MCP configuration:

```json
{
  "mcpServers": {
    "printify": {
      "command": "node",
      "args": ["/path/to/printify-mcp-server/dist/index.js"],
      "env": {
        "PRINTIFY_API_TOKEN": "your_token"
      }
    }
  }
}
```

## File Structure

```
printify-mcp-server/
├── src/
│   └── index.ts                 # Main MCP server implementation
├── dist/                        # Compiled JavaScript (generated)
├── package.json                 # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── .env.example                # Environment variable template
├── .gitignore                  # Git ignore rules
├── LICENSE                     # MIT License
├── README.md                   # Main documentation
├── DEPLOYMENT.md               # Deployment guide
├── EXAMPLES.md                 # Usage examples
├── PROJECT_SUMMARY.md          # This file
└── printify-openapi.yaml       # OpenAPI specification
```

## Future Enhancements

Potential improvements:

1. **Caching Layer**: Cache catalog data to reduce API calls
2. **Webhook Support**: Receive real-time updates from Printify
3. **Batch Operations**: Process multiple products/orders in parallel
4. **Analytics**: Track product performance and sales
5. **Multi-Account**: Support multiple Printify accounts
6. **Advanced Error Recovery**: Automatic retry with exponential backoff

## Contributing

Contributions are welcome! Areas for contribution:

- Additional tools for new Printify API endpoints
- Enhanced error handling
- Performance optimizations
- Documentation improvements
- Example workflows

## Resources

- **Printify API Docs**: https://developers.printify.com/
- **MCP Specification**: https://modelcontextprotocol.io/
- **MCP SDK**: https://github.com/modelcontextprotocol/sdk
- **Stainless**: https://stainless.com/

## Support

For issues:
- **MCP Server**: Open issue in repository
- **Printify API**: Contact Printify support
- **MCP Protocol**: Visit MCP documentation

## License

MIT License - Free for commercial and personal use

---

## Summary

This project provides everything needed to integrate Printify's print-on-demand services with AI agents through the Model Context Protocol. It includes a production-ready MCP server, comprehensive documentation, deployment guides, and an OpenAPI specification.

The server enables AI agents to:
- Browse Printify's product catalog
- Create custom products with designs
- Publish products to e-commerce platforms
- Manage orders and fulfillment

All through simple, well-documented tool calls.

**Ready to deploy and use with Manus or any MCP-compatible AI agent.**

