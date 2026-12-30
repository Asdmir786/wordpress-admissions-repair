<?php
define('WP_HOME', getenv('FMCU_PUBLIC') ?: 'http://127.0.0.1:4631');
define('WP_SITEURL', WP_HOME);
define('FMCU_AFTER', rtrim(getenv('FMCU_AFTER') ?: 'http://127.0.0.1:4630','/'));
define('WP_ENVIRONMENT_TYPE', getenv('FMCU_PUBLIC') ? 'production' : 'local');
define('WP_DEFAULT_THEME', 'fmcu');
define('WP_HTTP_BLOCK_EXTERNAL', true);
define('DISABLE_WP_CRON', true);
define('DISALLOW_FILE_MODS', true);
define('AUTOMATIC_UPDATER_DISABLED', true);
define('WP_DEBUG', false);
define('WP_DEBUG_DISPLAY', false);
define('DB_HOST', getenv('FMCU_DB_HOST') ?: 'localhost');
define('DB_USER', getenv('FMCU_DB_USER') ?: 'fmcu');
define('DB_NAME', getenv('FMCU_DB_NAME') ?: 'fmcu');
define('DB_PASSWORD', getenv('FMCU_DB_PASSWORD') ?: '');
define('DB_CHARSET', 'utf8mb4');
define('DB_COLLATE', '');
$table_prefix = 'fmcu_';
if (!getenv('FMCU_DB_HOST')) define('DB_PATH', (getenv('FMCU_RECORDS') ?: dirname(__DIR__)) . '/fmcu.sqlite');
$secret = getenv('FMCU_SALT') ?: file_get_contents(dirname(__DIR__).'/salt');
foreach (['AUTH','SECURE_AUTH','LOGGED_IN','NONCE'] as $scope) {
    foreach (['_KEY','_SALT'] as $type) define($scope.$type, hash_hmac('sha512',$scope.$type,$secret));
}
unset($secret);
if (!defined('ABSPATH')) define('ABSPATH', __DIR__.'/');
require_once ABSPATH.'wp-settings.php';

