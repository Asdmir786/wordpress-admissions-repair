FROM wordpress:7.2-php8.4-apache@sha256:0e2cddfaa14243973d6954a01d82f73e6c493cb350b4458a1a9230694118b311
RUN apt-get update && apt-get install -y --no-install-recommends libpq-dev \
    && docker-php-ext-install pdo_pgsql && rm -rf /var/lib/apt/lists/* \
    && printf 'expose_php=Off\ndisplay_errors=Off\nfile_uploads=Off\npost_max_size=24K\n' > /usr/local/etc/php/conf.d/campus.ini
WORKDIR /srv/campus
ENV FMCU_WP=/srv/campus/legacy/wp FMCU_RECORDS=/srv/campus/legacy/data
RUN mkdir -p legacy/data && chown www-data:www-data legacy/data && cp -a /usr/src/wordpress legacy/wp
COPY sqlite-database-integration legacy/wp/wp-content/plugins/sqlite-database-integration
COPY sqlite-database-integration/db.copy legacy/wp/wp-content/db.php
COPY legacy/wp-config.php legacy/wp/
COPY legacy/admissions.php legacy/wp/wp-content/mu-plugins/admissions.php
COPY legacy/theme legacy/wp/wp-content/themes/fmcu
COPY legacy/Transcript.pdf /srv/campus/Transcript.pdf
COPY legacy/records.php legacy/seed.php legacy/
COPY shared/content.json shared/export.json shared/
COPY modern modern
RUN chown -R www-data:www-data modern/storage modern/bootstrap/cache
COPY hosting/entry.php /var/www/html/index.php
ENTRYPOINT []
CMD ["apache2-foreground"]
