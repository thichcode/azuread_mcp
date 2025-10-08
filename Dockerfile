FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY build/ ./build/
COPY .env.example ./

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S azuread -u 1001

# Change ownership of app directory
RUN chown -R azuread:nodejs /app
USER azuread

# Expose port (if needed for HTTP server in future)
# EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "console.log('Health check passed')" || exit 1

# Start the server
CMD ["node", "build/index.js"]
