# Use the official Nginx image (lightweight Alpine version)
FROM nginx:alpine

# Copy the custom Nginx configuration to support proper routing if needed
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy the static website files (HTML, CSS, JS, etc.) to the Nginx html directory
COPY . /usr/share/nginx/html

# Expose port 8080 (Cloud Run default requirement)
EXPOSE 8080

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
