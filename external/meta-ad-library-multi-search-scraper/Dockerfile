# Use Puppeteer image instead of Playwright/Camoufox
FROM apify/actor-node-puppeteer-chrome:22 AS builder

# Check preinstalled packages
RUN npm ls @crawlee/core apify puppeteer || true

# Copy just package.json and package-lock.json
COPY --chown=myuser:myuser package*.json ./

# Install all dependencies. Don't audit to speed up the installation.
RUN npm install --include=dev --audit=false

# Next, copy the source files
COPY --chown=myuser:myuser . ./

# Build the project
RUN npm run build

# Create final image
FROM apify/actor-node-puppeteer-chrome:22

# Copy just package.json and package-lock.json
COPY --chown=myuser:myuser package*.json ./

# Install NPM packages, skip development dependencies
RUN npm --quiet set progress=false \
    && npm install --omit=dev \
    && echo "Installed NPM packages:" \
    && (npm list --omit=dev --all || true) \
    && echo "Node.js version:" \
    && node --version \
    && echo "NPM version:" \
    && npm --version \
    && rm -r ~/.npm

# Copy built JS files from builder image
COPY --from=builder --chown=myuser:myuser /home/myuser/dist ./dist

# Copy the remaining files
COPY --chown=myuser:myuser . ./

# Run the image
CMD ["node", "dist/main.js"]
