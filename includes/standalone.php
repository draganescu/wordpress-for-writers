<?php
/**
 * Writer as the only admin, on a WordPress without wp-admin's screens.
 *
 * Lean core (https://github.com/draganescu/lean-wp) ships those screens as a
 * plugin of their own. Without it there is no admin.php to hold Writer's two
 * pages, so they answer at wp-admin/admin-post.php, which every WordPress has
 * and which is an admin request as well: is_admin() is true and the sign-in
 * cookies for wp-admin apply. The pages fire the same hooks as on admin.php, so
 * the rest of the plugin doesn't know the difference.
 *
 * On a WordPress with its admin, nothing here has a hook.
 */

defined( 'ABSPATH' ) || exit;

/**
 * Whether wp-admin's screens are there.
 */
function wfw_has_wp_admin() {
    static $has = null;
    if ( null === $has ) {
        $has = is_file( ABSPATH . 'wp-admin/admin.php' );
    }
    return $has;
}

/**
 * The URL of one of Writer's pages: WFW_PAGE or WFW_EDITOR_PAGE.
 */
function wfw_page_url( $page = WFW_PAGE ) {
    return admin_url( ( wfw_has_wp_admin() ? 'admin.php?page=' : 'admin-post.php?action=wfw&page=' ) . $page );
}

if ( wfw_has_wp_admin() ) {
    return;
}

// Signed out: the sign-in page, and back here after it.
add_action( 'admin_post_nopriv_wfw', 'auth_redirect' );

add_action( 'admin_post_wfw', function () {
    // As admin.php does; it also moves the page to HTTPS where the admin needs it.
    auth_redirect();

    $page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : WFW_PAGE; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only picks the page to show.
    if ( WFW_EDITOR_PAGE === $page ) {
        wfw_standalone_take_over_note();
        // Prints the page and exits (includes/editor.php).
        wfw_standalone_screen( 'admin_page_' . WFW_EDITOR_PAGE, $page );
        exit;
    }
    if ( WFW_PAGE !== $page ) {
        wp_die( esc_html__( 'There is no such page.', 'wordpress-for-writers' ), 404 );
    }
    if ( ! wfw_user_can_write() ) {
        wp_die(
            esc_html__( 'If you think you should be writing here, ask one of the site’s administrators.', 'wordpress-for-writers' ),
            esc_html__( 'Writer is for the people who write on this site', 'wordpress-for-writers' ),
            array(
                'response'  => 403,
                'link_url'  => esc_url( home_url( '/' ) ),
                'link_text' => esc_html__( 'Go to the site', 'wordpress-for-writers' ),
            )
        );
    }

    wfw_standalone_screen( 'toplevel_page_' . WFW_PAGE, $page );
    iframe_header( esc_html__( 'Writer', 'wordpress-for-writers' ) );
    wfw_render_app();
    iframe_footer();
    exit;
} );

/**
 * What admin.php sets up for a plugin's page before it draws it.
 */
function wfw_standalone_screen( $hook, $page ) {
    // phpcs:disable WordPress.WP.GlobalVariablesOverride -- admin.php sets these for its pages, and core's admin functions read them.
    $GLOBALS['hook_suffix'] = $hook;
    $GLOBALS['plugin_page'] = $page;
    // phpcs:enable
    set_current_screen( $hook );

    // admin.php schedules these, and nothing else does.
    foreach ( array( 'wp_scheduled_delete', 'delete_expired_transients' ) as $event ) {
        if ( ! wp_next_scheduled( $event ) ) {
            wp_schedule_event( time(), 'daily', $event );
        }
    }

    do_action( "load-{$hook}" ); // phpcs:ignore WordPress.NamingConventions.ValidHookName, WordPress.NamingConventions.PrefixAllGlobals -- core's hook for an admin page.
}

/**
 * "Take over" in the editor's lock dialog links to post.php, which editor.js
 * points here instead. This does what post.php does with that link.
 */
function wfw_standalone_take_over_note() {
    if ( empty( $_GET['get-post-lock'] ) ) {
        return;
    }
    $post_id = isset( $_GET['post'] ) ? absint( $_GET['post'] ) : 0;
    check_admin_referer( 'lock-post_' . $post_id );
    if ( wfw_user_can_write() && 'post' === get_post_type( $post_id ) && current_user_can( 'edit_post', $post_id ) ) {
        require_once ABSPATH . 'wp-admin/includes/post.php';
        wp_set_post_lock( $post_id );
    }
    wp_safe_redirect( wfw_editor_url( $post_id ) );
    exit;
}

/**
 * Edit links, in the theme and in emails, open the note in the app. There is
 * no other editor for pages and the rest, so those have no link. The editor
 * only reads an autosave's id from its link.
 */
add_filter( 'get_edit_post_link', function ( $link, $post_id ) {
    $type = get_post_type( $post_id );
    if ( 'revision' === $type ) {
        return $link;
    }
    return 'post' === $type ? wfw_page_url() . '#note=' . (int) $post_id : '';
}, 10, 2 );

// Lean core asks which admin the site has: for /admin and /wp-admin, and for the end of its installer.
add_filter( 'lean_admin_url', function ( $url ) {
    return $url ? $url : wfw_page_url();
} );

// Companion plugins' own screens need wp-admin's, so the user menu doesn't link to them.
add_filter( 'wfw_sidebar_links', function ( $links ) {
    return array_filter( (array) $links, function ( $link ) {
        return ! is_array( $link ) || 0 !== strpos( (string) ( $link['url'] ?? '' ), admin_url( 'admin.php' ) );
    } );
}, PHP_INT_MAX );
