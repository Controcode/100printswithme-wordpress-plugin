FROM wordpress:latest

# Install requirements for WP-CLI (mariadb-client is needed for db operations)
RUN apt-get update && apt-get install -y \
    less \
    mariadb-client \
    sudo \
    && rm -rf /var/lib/apt/lists/*

# Download and install WP-CLI
RUN curl -o /usr/local/bin/wp https://raw.githubusercontent.com/wp-cli/builds/gh-pages/phar/wp-cli.phar \
    && chmod +x /usr/local/bin/wp

# Add a wrapper script or alias to run wp-cli as root if needed, or just let users use --allow-root
# Let's create a symlink or short script to make running 'wp' easier
RUN echo '#!/bin/bash\n/usr/local/bin/wp --allow-root "$@"' > /usr/local/bin/wp-root \
    && chmod +x /usr/local/bin/wp-root
