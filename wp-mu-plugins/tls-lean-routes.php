<?php
/**
 * Plugin Name: TLS Lean Routes (mu-plugin)
 * Description: On the headless read routes ONLY (tls-shop/v1/product-view, shop-view, brands-page, home-products)
 *              plugins these routes do not need are not loaded. Every other request (shop, admin, checkout, cart,
 *              account, other REST routes) loads all plugins as before.
 *
 * Same idea as mcg-lean-product-route.php (MCG project), adapted for this project's routes.
 *
 * Install: upload to  /wp-content/mu-plugins/tls-lean-routes.php  (mu-plugins, NOT plugins; nothing to activate).
 * Remove:  delete the file. The site is exactly as before.
 * Check:   the response gets the header  X-TLS-Lean-Skipped: <how many plugins were left out>.
 *
 * IMPORTANT: folder names below are GUESSES from the REST namespaces. Open wp-admin > Plugins (or FTP wp-content/plugins)
 * and fix the names. A name that does not exist is harmless (nothing is skipped for it).
 */

if (!defined('ABSPATH')) {
    exit;
}

// Routes that get the lean plugin list (only these READ routes; cart / checkout / account must stay full).
function tls_lean_routes() {
    return array(
        '/wp-json/tls-shop/v1/product-view',
        '/wp-json/tls-shop/v1/shop-view',
        '/wp-json/tls-shop/v1/brands-page',
        '/wp-json/tls-shop/v1/home-products',
        'rest_route=/tls-shop/v1/product-view',
        'rest_route=/tls-shop/v1/shop-view',
        'rest_route=/tls-shop/v1/brands-page',
        'rest_route=/tls-shop/v1/home-products',
    );
}

function tls_lean_is_lean_route() {
    $uri = $_SERVER['REQUEST_URI'] ?? '';
    foreach (tls_lean_routes() as $needle) {
        if (strpos($uri, $needle) !== false) {
            return true;
        }
    }
    return false;
}

// Plugin FOLDER names (wp-content/plugins/<folder>), exact match.
function tls_lean_skip_folders() {
    return array(
        // ---- Tier A: forms / mail / front-end widgets / admin tools: nothing to do with product data ----
        'contact-form-7',
        'akismet',
        'addonify-compare-products',
        'addonify-quick-view',
        'import-users-from-csv-with-meta',
        'better-search-replace',
        'wordpress-importer',
        'wp-all-import-pro',
        'wpai-woocommerce-add-on',
        'wc-invoice-to-school',

        // ---- Tier B: check the JSON first. Remove the "//" on ONE line at a time. ----
        // 'viva-com-smart-for-woocommerce', // payment gateway (checkout only)
        // 'woo-smart-wishlist',
        // 'kg-gift-vouchers',
        // 'kg-shop-quick-cart',
        // 'ajax-search-for-woocommerce',
        // 'advanced-woo-search',
        // 'woocommerce-products-filter',
        // 'learningstore-filters',        // may feed shop-view filters: check
        // 'litespeed-cache',              // cache plugin: usually keep
    );
}

// Tier C (prefix match). WPGraphQL is used by the Next.js header/footer/brands, but NOT by the 4 routes above.
// Try it last and compare the JSON.
function tls_lean_skip_prefixes() {
    return array(
        // 'wp-graphql',
    );
}

// NEVER skip: woocommerce, the TLS plugin (tls-headless / tls-shop / tls-account / tls-checkout / tls-forms),
// product / brand / price / discount plugins, ACF, SEO plugin, object cache.

$GLOBALS['tls_lean_skipped'] = 0;

add_filter('option_active_plugins', function ($plugins) {
    if (!is_array($plugins) || !tls_lean_is_lean_route()) {
        return $plugins;
    }
    $GLOBALS['tls_lean_skipped'] = 0; // the option is read many times per request: count from zero each time
    $folders  = tls_lean_skip_folders();
    $prefixes = tls_lean_skip_prefixes();
    $kept = array();
    foreach ($plugins as $plugin) {
        $dir  = explode('/', $plugin)[0];
        $skip = in_array($dir, $folders, true);
        foreach ($prefixes as $prefix) {
            if (strpos($dir, $prefix) === 0) {
                $skip = true;
            }
        }
        if ($skip) {
            $GLOBALS['tls_lean_skipped']++;
        } else {
            $kept[] = $plugin;
        }
    }
    return $kept;
});

// Proof that it is on: the answer says how many plugins were left out
add_filter('rest_post_dispatch', function ($response) {
    if ($GLOBALS['tls_lean_skipped'] > 0 && !headers_sent()) {
        header('X-TLS-Lean-Skipped: ' . (int) $GLOBALS['tls_lean_skipped']);
    }
    return $response;
}, PHP_INT_MAX);
