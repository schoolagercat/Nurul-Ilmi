<?php
/**
 * Plugin Name: SDMNI Website API
 * Description: REST API, authentication, and roles for the SD Muhammadiyah Nurul Ilmi website.
 * Version: 1.0.0
 * Requires at least: 6.8
 * Requires PHP: 8.3
 * Text Domain: sdmni-api
 */

namespace SDMNI\API;

defined('ABSPATH') || exit;

const VERSION = '1.0.0';
const REST_NAMESPACE = 'sdmni/v1';
const ACTIVE_META_KEY = 'sdmni_active';

function table_names(): array
{
    global $wpdb;

    return [
        'records' => $wpdb->prefix . 'sdmni_records',
        'registrations' => $wpdb->prefix . 'sdmni_registrations',
        'messages' => $wpdb->prefix . 'sdmni_messages',
        'rate_limits' => $wpdb->prefix . 'sdmni_rate_limits',
    ];
}

function role_capabilities(): array
{
    return [
        'super_admin' => [
            'sdmni_access_dashboard',
            'sdmni_manage_profile',
            'sdmni_manage_news',
            'sdmni_manage_staff',
            'sdmni_manage_facilities',
            'sdmni_manage_programs',
            'sdmni_manage_extracurriculars',
            'sdmni_manage_achievements',
            'sdmni_manage_gallery',
            'sdmni_manage_downloads',
            'sdmni_manage_messages',
            'sdmni_manage_ppdb',
            'sdmni_manage_applicants',
            'sdmni_manage_users',
            'sdmni_manage_settings',
            'sdmni_upload_media',
        ],
        'admin_konten' => [
            'sdmni_access_dashboard',
            'sdmni_manage_profile',
            'sdmni_manage_news',
            'sdmni_manage_staff',
            'sdmni_manage_facilities',
            'sdmni_manage_programs',
            'sdmni_manage_extracurriculars',
            'sdmni_manage_achievements',
            'sdmni_manage_gallery',
            'sdmni_manage_downloads',
            'sdmni_manage_messages',
            'sdmni_upload_media',
        ],
        'panitia_ppdb' => [
            'sdmni_access_dashboard',
            'sdmni_manage_ppdb',
            'sdmni_manage_applicants',
        ],
    ];
}

function role_labels(): array
{
    return [
        'super_admin' => 'Super Admin',
        'admin_konten' => 'Admin Konten',
        'panitia_ppdb' => 'Panitia PPDB',
    ];
}

function create_table(string $sql, string $table_name): void
{
    global $wpdb;

    $wpdb->last_error = '';
    dbDelta($sql);

    if ($wpdb->last_error !== '') {
        wp_die(
            esc_html(sprintf('Gagal membuat tabel "%s".', $table_name)),
            esc_html__('Plugin activation failed', 'sdmni-api'),
            ['back_link' => true]
        );
    }

    $created_table = $wpdb->get_var(
        $wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($table_name))
    );

    if ($created_table !== $table_name) {
        wp_die(
            esc_html(sprintf('Tabel "%s" tidak tersedia setelah aktivasi plugin.', $table_name)),
            esc_html__('Plugin activation failed', 'sdmni-api'),
            ['back_link' => true]
        );
    }
}

function install_tables(): void
{
    global $wpdb;

    require_once ABSPATH . 'wp-admin/includes/upgrade.php';

    $tables = table_names();
    $charset_collate = $wpdb->get_charset_collate();

    $sql = "CREATE TABLE {$tables['records']} (
        record_type varchar(32) NOT NULL,
        record_id varchar(64) NOT NULL,
        record_slug varchar(191) DEFAULT NULL,
        record_data longtext NOT NULL,
        created_at datetime NOT NULL,
        updated_at datetime NOT NULL,
        sort_order int NOT NULL DEFAULT 0,
        PRIMARY KEY  (record_type,record_id),
        UNIQUE KEY record_slug (record_slug)
    ) {$charset_collate};";
    create_table($sql, $tables['records']);

    $sql = "CREATE TABLE {$tables['registrations']} (
        id varchar(64) NOT NULL,
        registration_code varchar(32) NOT NULL,
        status varchar(24) NOT NULL,
        registration_data longtext NOT NULL,
        created_at datetime NOT NULL,
        updated_at datetime NOT NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY registration_code (registration_code),
        KEY status (status),
        KEY created_at (created_at)
    ) {$charset_collate};";
    create_table($sql, $tables['registrations']);

    $sql = "CREATE TABLE {$tables['messages']} (
        id varchar(64) NOT NULL,
        is_read tinyint(1) NOT NULL DEFAULT 0,
        message_data longtext NOT NULL,
        created_at datetime NOT NULL,
        updated_at datetime NOT NULL,
        PRIMARY KEY  (id),
        KEY is_read (is_read),
        KEY created_at (created_at)
    ) {$charset_collate};";
    create_table($sql, $tables['messages']);

    $sql = "CREATE TABLE {$tables['rate_limits']} (
        rate_key char(64) NOT NULL,
        attempts int unsigned NOT NULL DEFAULT 0,
        window_started datetime NOT NULL,
        expires_at datetime NOT NULL,
        PRIMARY KEY  (rate_key),
        KEY expires_at (expires_at)
    ) {$charset_collate};";
    create_table($sql, $tables['rate_limits']);
}

function install_roles(): void
{
    $role_names = role_capabilities();
    $labels = role_labels();
    $all_capabilities = array_values(array_unique(array_merge(...array_values($role_names))));

    foreach ($role_names as $role_slug => $capabilities) {
        add_role($role_slug, $labels[$role_slug], []);
        $role = get_role($role_slug);

        if (!$role) {
            wp_die(
                esc_html(sprintf('Gagal membuat role WordPress "%s".', $role_slug)),
                esc_html__('Plugin activation failed', 'sdmni-api'),
                ['back_link' => true]
            );
        }

        foreach ($all_capabilities as $capability) {
            $role->remove_cap($capability);
        }

        foreach ($capabilities as $capability) {
            $role->add_cap($capability);
        }
    }
}

function activate(): void
{
    install_tables();
    install_roles();
    seed_records();
    update_option('sdmni_api_version', VERSION, false);
}

register_activation_hook(__FILE__, __NAMESPACE__ . '\activate');
add_action('rest_api_init', __NAMESPACE__ . '\register_routes');

function register_routes(): void
{
    register_rest_route(REST_NAMESPACE, '/auth/session', [
        'methods' => 'GET',
        'callback' => __NAMESPACE__ . '\current_session',
        'permission_callback' => __NAMESPACE__ . '\require_managed_session',
    ]);

    register_rest_route(REST_NAMESPACE, '/auth/login', [
        'methods' => 'POST',
        'callback' => __NAMESPACE__ . '\login',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route(REST_NAMESPACE, '/auth/logout', [
        'methods' => 'POST',
        'callback' => __NAMESPACE__ . '\logout',
        'permission_callback' => __NAMESPACE__ . '\require_login',
    ]);

    register_rest_route(REST_NAMESPACE, '/pengguna', [
        [
            'methods' => 'GET',
            'callback' => __NAMESPACE__ . '\list_users',
            'permission_callback' => permission_for('sdmni_manage_users'),
        ],
        [
            'methods' => 'POST',
            'callback' => __NAMESPACE__ . '\create_user',
            'permission_callback' => permission_for('sdmni_manage_users'),
        ],
    ]);

    register_rest_route(REST_NAMESPACE, '/pengguna/(?P<id>\d+)', [
        [
            'methods' => 'PUT',
            'callback' => __NAMESPACE__ . '\update_user',
            'permission_callback' => permission_for('sdmni_manage_users'),
        ],
        [
            'methods' => 'DELETE',
            'callback' => __NAMESPACE__ . '\delete_user',
            'permission_callback' => permission_for('sdmni_manage_users'),
        ],
    ]);

    register_rest_route(REST_NAMESPACE, '/sekolah/profil', [
        [
            'methods' => 'GET',
            'callback' => __NAMESPACE__ . '\get_school_profile',
            'permission_callback' => '__return_true',
        ],
        [
            'methods' => 'PUT',
            'callback' => __NAMESPACE__ . '\update_school_profile',
            'permission_callback' => __NAMESPACE__ . '\can_update_school_profile',
        ],
    ]);

    $resources = [
        'guru-staf' => ['teachers', 'sdmni_manage_staff', 'guru'],
        'fasilitas' => ['facilities', 'sdmni_manage_facilities', 'fasilitas'],
        'program' => ['programs', 'sdmni_manage_programs', 'program'],
        'ekstrakurikuler' => ['extracurriculars', 'sdmni_manage_extracurriculars', 'ekskul'],
        'prestasi' => ['achievements', 'sdmni_manage_achievements', 'prestasi'],
        'berita' => ['news', 'sdmni_manage_news', 'berita'],
        'galeri' => ['gallery', 'sdmni_manage_gallery', 'galeri'],
        'unduhan' => ['downloads', 'sdmni_manage_downloads', 'unduhan'],
    ];

    foreach ($resources as $route => [$type, $capability, $id_prefix]) {
        register_rest_route(REST_NAMESPACE, '/' . $route, [
            [
                'methods' => 'GET',
                'callback' => static fn () => list_records($type),
                'permission_callback' => '__return_true',
            ],
            [
                'methods' => 'POST',
                'callback' => static fn (\WP_REST_Request $request) => create_record($request, $type, $id_prefix),
                'permission_callback' => permission_for($capability),
            ],
        ]);

        $item_routes = [];

        if ($type === 'news') {
            $item_routes[] = [
                'methods' => 'GET',
                'callback' => static fn (\WP_REST_Request $request) => get_news_by_slug($request),
                'permission_callback' => '__return_true',
            ];
        }

        $item_routes[] = [
            'methods' => 'PUT',
            'callback' => static fn (\WP_REST_Request $request) => update_record($request, $type),
            'permission_callback' => permission_for($capability),
        ];
        $item_routes[] = [
            'methods' => 'DELETE',
            'callback' => static fn (\WP_REST_Request $request) => delete_record($request, $type),
            'permission_callback' => permission_for($capability),
        ];

        register_rest_route(REST_NAMESPACE, '/' . $route . '/(?P<id>[^/]+)', $item_routes);
    }

    register_rest_route(REST_NAMESPACE, '/upload', [
        'methods' => 'POST',
        'callback' => __NAMESPACE__ . '\upload_image',
        'permission_callback' => permission_for('sdmni_upload_media'),
    ]);

    register_rest_route(REST_NAMESPACE, '/ppdb/info', [
        [
            'methods' => 'GET',
            'callback' => __NAMESPACE__ . '\get_ppdb_info',
            'permission_callback' => '__return_true',
        ],
        [
            'methods' => 'PUT',
            'callback' => __NAMESPACE__ . '\update_ppdb_info',
            'permission_callback' => permission_for('sdmni_manage_ppdb'),
        ],
    ]);

    register_rest_route(REST_NAMESPACE, '/ppdb/pendaftaran', [
        [
            'methods' => 'GET',
            'callback' => __NAMESPACE__ . '\list_registrations',
            'permission_callback' => permission_for('sdmni_manage_applicants'),
        ],
        [
            'methods' => 'POST',
            'callback' => __NAMESPACE__ . '\create_registration',
            'permission_callback' => '__return_true',
        ],
    ]);

    register_rest_route(REST_NAMESPACE, '/ppdb/pendaftaran/(?P<id>[A-Za-z0-9_-]{1,64})', [
        [
            'methods' => 'PUT',
            'callback' => __NAMESPACE__ . '\update_registration',
            'permission_callback' => permission_for('sdmni_manage_applicants'),
        ],
        [
            'methods' => 'DELETE',
            'callback' => __NAMESPACE__ . '\delete_registration',
            'permission_callback' => permission_for('sdmni_manage_applicants'),
        ],
    ]);

    register_rest_route(REST_NAMESPACE, '/kontak/pesan', [
        [
            'methods' => 'GET',
            'callback' => __NAMESPACE__ . '\list_messages',
            'permission_callback' => permission_for('sdmni_manage_messages'),
        ],
        [
            'methods' => 'POST',
            'callback' => __NAMESPACE__ . '\create_message',
            'permission_callback' => '__return_true',
        ],
    ]);

    register_rest_route(REST_NAMESPACE, '/kontak/pesan/(?P<id>[A-Za-z0-9_-]{1,64})', [
        [
            'methods' => 'PATCH',
            'callback' => __NAMESPACE__ . '\update_message',
            'permission_callback' => permission_for('sdmni_manage_messages'),
        ],
        [
            'methods' => 'DELETE',
            'callback' => __NAMESPACE__ . '\delete_message',
            'permission_callback' => permission_for('sdmni_manage_messages'),
        ],
    ]);
}

function permission_for(string $capability): callable
{
    return static function () use ($capability) {
        if (!is_user_logged_in()) {
            return new \WP_Error(
                'sdmni_auth_required',
                'Silakan masuk untuk mengakses fitur ini.',
                ['status' => 401]
            );
        }

        if (!current_user_can($capability)) {
            return new \WP_Error(
                'sdmni_forbidden',
                'Anda tidak memiliki izin untuk melakukan tindakan ini.',
                ['status' => 403]
            );
        }

        return true;
    };
}

function require_login()
{
    if (!is_user_logged_in()) {
        return new \WP_Error(
            'sdmni_auth_required',
            'Silakan masuk untuk mengakses fitur ini.',
            ['status' => 401]
        );
    }

    return true;
}

function require_managed_session()
{
    if (!is_user_logged_in()) {
        $cookie_name = defined('LOGGED_IN_COOKIE') ? LOGGED_IN_COOKIE : '';
        $cookie = $cookie_name !== '' && isset($_COOKIE[$cookie_name]) && is_string($_COOKIE[$cookie_name])
            ? wp_unslash($_COOKIE[$cookie_name])
            : '';
        $user_id = $cookie !== '' ? wp_validate_auth_cookie($cookie, 'logged_in') : false;

        if (!$user_id) {
            return new \WP_Error(
                'sdmni_auth_required',
                'Silakan masuk untuk mengakses fitur ini.',
                ['status' => 401]
            );
        }

        wp_set_current_user($user_id);
    }

    $user = wp_get_current_user();
    if (
        managed_role($user) === null
        || get_user_meta($user->ID, ACTIVE_META_KEY, true) === '0'
    ) {
        return new \WP_Error(
            'sdmni_managed_user_required',
            'Akun ini tidak memiliki akses ke panel pengelola.',
            ['status' => 403]
        );
    }

    return true;
}

function current_session(): \WP_REST_Response
{
    $user = wp_get_current_user();
    $role = managed_role($user);

    return new \WP_REST_Response([
        'id' => (string) $user->ID,
        'nama' => $user->display_name,
        'email' => $user->user_email,
        'role' => $role,
        'roleLabel' => role_labels()[$role],
        'nonce' => wp_create_nonce('wp_rest'),
    ]);
}

function request_identity(): string
{
    $ip_address = isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : '';

    if (!filter_var($ip_address, FILTER_VALIDATE_IP)) {
        $ip_address = 'unknown';
    }

    return $ip_address;
}

function consume_rate_limit(string $scope, string $identity, int $limit, int $window_seconds)
{
    global $wpdb;

    $table = table_names()['rate_limits'];
    $key = hash_hmac('sha256', $scope . '|' . strtolower($identity), wp_salt('auth'));
    $now = current_time('mysql', true);
    $cutoff = gmdate('Y-m-d H:i:s', time() - $window_seconds);
    $expires = gmdate('Y-m-d H:i:s', time() + $window_seconds);

    if (str_ends_with($scope, '-ip')) {
        $deleted = $wpdb->query(
            $wpdb->prepare("DELETE FROM {$table} WHERE expires_at <= %s", $now)
        );

        if ($deleted === false) {
            return new \WP_Error(
                'sdmni_rate_limit_storage_error',
                'Pembatasan permintaan sementara tidak tersedia.',
                ['status' => 500]
            );
        }
    }

    $query = $wpdb->prepare(
        "INSERT INTO {$table} (rate_key, attempts, window_started, expires_at)
        VALUES (%s, 1, %s, %s)
        ON DUPLICATE KEY UPDATE
            expires_at = IF(window_started < %s, %s, expires_at),
            attempts = IF(window_started < %s, 1, attempts + 1),
            window_started = IF(window_started < %s, %s, window_started)",
        $key,
        $now,
        $expires,
        $cutoff,
        $expires,
        $cutoff,
        $cutoff,
        $cutoff,
        $now
    );

    if ($wpdb->query($query) === false) {
        return new \WP_Error(
            'sdmni_rate_limit_storage_error',
            'Pembatasan permintaan sementara tidak tersedia.',
            ['status' => 500]
        );
    }

    $attempts = $wpdb->get_var(
        $wpdb->prepare("SELECT attempts FROM {$table} WHERE rate_key = %s", $key)
    );

    if ($attempts === null) {
        return new \WP_Error(
            'sdmni_rate_limit_storage_error',
            'Pembatasan permintaan sementara tidak tersedia.',
            ['status' => 500]
        );
    }

    return (int) $attempts > $limit;
}

function rate_limit_blocked(string $scope, string $identity, int $limit, int $window_seconds)
{
    global $wpdb;

    $table = table_names()['rate_limits'];
    $key = hash_hmac('sha256', $scope . '|' . strtolower($identity), wp_salt('auth'));
    $cutoff = gmdate('Y-m-d H:i:s', time() - $window_seconds);
    $wpdb->last_error = '';
    $attempts = $wpdb->get_var(
        $wpdb->prepare(
            "SELECT attempts FROM {$table} WHERE rate_key = %s AND window_started >= %s",
            $key,
            $cutoff
        )
    );

    if ($wpdb->last_error !== '') {
        return new \WP_Error(
            'sdmni_rate_limit_storage_error',
            'Pembatasan permintaan sementara tidak tersedia.',
            ['status' => 500]
        );
    }

    return $attempts !== null && (int) $attempts >= $limit;
}

function record_login_failure(string $ip_address, string $email, int $window_seconds)
{
    $ip_attempts = consume_rate_limit('login-ip', $ip_address, 20, $window_seconds);

    if (is_wp_error($ip_attempts)) {
        return $ip_attempts;
    }

    $email_attempts = consume_rate_limit('login-email', $email, 5, $window_seconds);

    if (is_wp_error($email_attempts)) {
        return $email_attempts;
    }

    return $ip_attempts || $email_attempts;
}

function rate_limit_response(int $window_seconds): \WP_REST_Response
{
    $response = new \WP_REST_Response([
        'code' => 'sdmni_rate_limited',
        'message' => 'Terlalu banyak percobaan. Silakan coba lagi nanti.',
        'data' => ['status' => 429],
    ], 429);
    $response->header('Retry-After', (string) $window_seconds);

    return $response;
}

function login(\WP_REST_Request $request)
{
    $raw_email = $request->get_param('email');
    $email = is_string($raw_email) ? sanitize_email($raw_email) : '';
    $password = $request->get_param('password');
    $window_seconds = 15 * MINUTE_IN_SECONDS;
    $ip_address = request_identity();
    $rate_email = $email !== '' ? $email : 'invalid';
    $ip_blocked = rate_limit_blocked('login-ip', $ip_address, 20, $window_seconds);

    if (is_wp_error($ip_blocked)) {
        return $ip_blocked;
    }

    $email_blocked = rate_limit_blocked('login-email', $rate_email, 5, $window_seconds);

    if (is_wp_error($email_blocked)) {
        return $email_blocked;
    }

    if ($ip_blocked || $email_blocked) {
        return rate_limit_response($window_seconds);
    }

    if (!is_email($email) || !is_string($password) || $password === '' || strlen($email) > 254 || strlen($password) > 4096) {
        $rate_limited = record_login_failure($ip_address, $rate_email, $window_seconds);

        if (is_wp_error($rate_limited)) {
            return $rate_limited;
        }
        if ($rate_limited) {
            return rate_limit_response($window_seconds);
        }

        return new \WP_Error(
            'sdmni_invalid_credentials',
            'Email atau kata sandi tidak valid.',
            ['status' => 401]
        );
    }

    $user = wp_signon([
        'user_login' => $email,
        'user_password' => $password,
        'remember' => true,
    ], is_ssl());

    if (is_wp_error($user)) {
        $rate_limited = record_login_failure($ip_address, $rate_email, $window_seconds);

        if (is_wp_error($rate_limited)) {
            return $rate_limited;
        }
        if ($rate_limited) {
            return rate_limit_response($window_seconds);
        }

        return new \WP_Error(
            'sdmni_invalid_credentials',
            'Email atau kata sandi tidak valid.',
            ['status' => 401]
        );
    }

    $role = managed_role($user);

    if ($role === null || get_user_meta($user->ID, ACTIVE_META_KEY, true) === '0') {
        wp_clear_auth_cookie();
        wp_set_current_user(0);
        $rate_limited = record_login_failure($ip_address, $rate_email, $window_seconds);

        if (is_wp_error($rate_limited)) {
            return $rate_limited;
        }
        if ($rate_limited) {
            return rate_limit_response($window_seconds);
        }

        return new \WP_Error(
            'sdmni_invalid_credentials',
            'Email atau kata sandi tidak valid.',
            ['status' => 401]
        );
    }

    wp_set_current_user($user->ID);
    $nonce = wp_create_nonce('wp_rest');

    return new \WP_REST_Response([
        'id' => (string) $user->ID,
        'nama' => $user->display_name,
        'email' => $user->user_email,
        'role' => $role,
        'roleLabel' => role_labels()[$role],
        'nonce' => $nonce,
    ]);
}

function logout(): \WP_REST_Response
{
    wp_logout();

    return new \WP_REST_Response(['sukses' => true]);
}

function managed_role(\WP_User $user): ?string
{
    $known_roles = array_keys(role_capabilities());

    if (in_array('administrator', $user->roles, true) || user_can($user, 'manage_options')) {
        return null;
    }

    foreach ($known_roles as $role) {
        if (in_array($role, $user->roles, true)) {
            return $role;
        }
    }

    return null;
}

function is_plugin_managed_user(\WP_User $user): bool
{
    return managed_role($user) !== null;
}

function user_response(\WP_User $user): array
{
    $role = managed_role($user);

    return [
        'id' => (string) $user->ID,
        'nama' => $user->display_name,
        'email' => $user->user_email,
        'role' => $role,
        'roleLabel' => $role === null ? '' : role_labels()[$role],
        'aktif' => get_user_meta($user->ID, ACTIVE_META_KEY, true) !== '0',
        'dibuatPada' => substr($user->user_registered, 0, 10),
    ];
}

function list_users(): array
{
    $users = get_users([
        'role__in' => array_keys(role_capabilities()),
        'orderby' => 'display_name',
        'order' => 'ASC',
        'number' => 0,
    ]);

    return array_values(array_map(
        __NAMESPACE__ . '\user_response',
        array_filter($users, __NAMESPACE__ . '\is_plugin_managed_user')
    ));
}

function validate_user_input(\WP_REST_Request $request, bool $creating)
{
    $input = $request->get_json_params();

    if (!is_array($input)) {
        return new \WP_Error('sdmni_invalid_user', 'Data pengguna harus berupa objek JSON.', ['status' => 400]);
    }

    $allowed_fields = ['nama', 'email', 'role', 'aktif', 'password'];
    if (array_diff(array_keys($input), $allowed_fields)) {
        return new \WP_Error('sdmni_invalid_user', 'Data pengguna berisi field yang tidak diizinkan.', ['status' => 400]);
    }

    if ($creating || array_key_exists('nama', $input)) {
        if (!isset($input['nama']) || !is_string($input['nama'])) {
            return new \WP_Error('sdmni_invalid_user_name', 'Nama pengguna wajib berupa teks.', ['status' => 400]);
        }
        $input['nama'] = sanitize_text_field($input['nama']);
        if ($input['nama'] === '' || strlen($input['nama']) > 191) {
            return new \WP_Error('sdmni_invalid_user_name', 'Nama pengguna wajib diisi dan maksimal 191 karakter.', ['status' => 400]);
        }
    }

    if ($creating || array_key_exists('email', $input)) {
        if (!isset($input['email']) || !is_string($input['email'])) {
            return new \WP_Error('sdmni_invalid_user_email', 'Alamat email pengguna wajib berupa teks.', ['status' => 400]);
        }
        $input['email'] = sanitize_email($input['email']);
        if (!is_email($input['email']) || strlen($input['email']) > 254) {
            return new \WP_Error('sdmni_invalid_user_email', 'Alamat email pengguna tidak valid.', ['status' => 400]);
        }
    }

    if ($creating || array_key_exists('role', $input)) {
        if (!isset($input['role']) || !is_string($input['role']) || !array_key_exists($input['role'], role_capabilities())) {
            return new \WP_Error('sdmni_invalid_user_role', 'Role pengguna tidak diizinkan.', ['status' => 400]);
        }
    }

    if (array_key_exists('aktif', $input) && !is_bool($input['aktif'])) {
        return new \WP_Error('sdmni_invalid_user_status', 'Field aktif harus bernilai true atau false.', ['status' => 400]);
    }

    if ($creating && (!isset($input['password']) || !is_string($input['password']) || strlen($input['password']) < 12)) {
        return new \WP_Error('sdmni_invalid_user_password', 'Kata sandi wajib diisi dengan minimal 12 karakter.', ['status' => 400]);
    }

    if (array_key_exists('password', $input) && (!is_string($input['password']) || strlen($input['password']) < 12)) {
        return new \WP_Error('sdmni_invalid_user_password', 'Kata sandi harus memiliki minimal 12 karakter.', ['status' => 400]);
    }

    return $input;
}

function create_user(\WP_REST_Request $request)
{
    $input = validate_user_input($request, true);

    if (is_wp_error($input)) {
        return $input;
    }

    if (email_exists($input['email'])) {
        return new \WP_Error('sdmni_duplicate_user_email', 'Email tersebut sudah digunakan.', ['status' => 409]);
    }

    $login_base = sanitize_user(current(explode('@', $input['email'])), true);
    if ($login_base === '') {
        $login_base = 'sdmni-user';
    }
    $user_login = $login_base;
    $suffix = 1;

    while (username_exists($user_login)) {
        $user_login = $login_base . '-' . $suffix;
        $suffix++;
    }

    $user_id = wp_insert_user([
        'user_login' => $user_login,
        'user_pass' => $input['password'],
        'user_email' => $input['email'],
        'display_name' => $input['nama'],
        'role' => $input['role'],
    ]);

    if (is_wp_error($user_id)) {
        return new \WP_Error('sdmni_user_create_failed', 'Pengguna tidak dapat dibuat.', ['status' => 400]);
    }

    update_user_meta($user_id, ACTIVE_META_KEY, !array_key_exists('aktif', $input) || $input['aktif'] ? '1' : '0');
    $user = get_user_by('id', $user_id);

    if (!$user instanceof \WP_User) {
        return new \WP_Error('sdmni_user_create_failed', 'Pengguna dibuat tetapi tidak dapat dibaca kembali.', ['status' => 500]);
    }

    return new \WP_REST_Response(user_response($user), 201);
}

function managed_user_from_request(\WP_REST_Request $request)
{
    $user = get_user_by('id', absint($request['id']));

    if (!$user instanceof \WP_User || !is_plugin_managed_user($user)) {
        return new \WP_Error('sdmni_user_not_found', 'Pengguna tidak ditemukan.', ['status' => 404]);
    }

    return $user;
}

function update_user(\WP_REST_Request $request)
{
    $user = managed_user_from_request($request);

    if (is_wp_error($user)) {
        return $user;
    }

    $input = validate_user_input($request, false);

    if (is_wp_error($input)) {
        return $input;
    }

    if (isset($input['email'])) {
        $existing_id = email_exists($input['email']);
        if ($existing_id && (int) $existing_id !== $user->ID) {
            return new \WP_Error('sdmni_duplicate_user_email', 'Email tersebut sudah digunakan.', ['status' => 409]);
        }
    }

    $user_data = ['ID' => $user->ID];
    if (array_key_exists('nama', $input)) {
        $user_data['display_name'] = $input['nama'];
    }
    if (array_key_exists('email', $input)) {
        $user_data['user_email'] = $input['email'];
    }
    if (array_key_exists('password', $input)) {
        $user_data['user_pass'] = $input['password'];
    }

    if (count($user_data) > 1) {
        $updated_id = wp_update_user($user_data);
        if (is_wp_error($updated_id)) {
            return new \WP_Error('sdmni_user_update_failed', 'Pengguna tidak dapat diperbarui.', ['status' => 400]);
        }
    }

    if (array_key_exists('role', $input)) {
        $user->set_role($input['role']);
    }
    if (array_key_exists('aktif', $input)) {
        update_user_meta($user->ID, ACTIVE_META_KEY, $input['aktif'] ? '1' : '0');
    }

    $updated_user = get_user_by('id', $user->ID);

    if (!$updated_user instanceof \WP_User) {
        return new \WP_Error('sdmni_user_update_failed', 'Pengguna diperbarui tetapi tidak dapat dibaca kembali.', ['status' => 500]);
    }

    return user_response($updated_user);
}

function delete_user(\WP_REST_Request $request)
{
    $user = managed_user_from_request($request);

    if (is_wp_error($user)) {
        return $user;
    }

    if ((int) get_current_user_id() === (int) $user->ID) {
        return new \WP_Error('sdmni_cannot_delete_self', 'Anda tidak dapat menghapus akun yang sedang digunakan.', ['status' => 400]);
    }

    if (!function_exists('wp_delete_user')) {
        require_once ABSPATH . 'wp-admin/includes/user.php';
    }

    if (!wp_delete_user($user->ID)) {
        return new \WP_Error('sdmni_user_delete_failed', 'Pengguna tidak dapat dihapus.', ['status' => 500]);
    }

    return new \WP_REST_Response(['sukses' => true]);
}

function activation_error(string $message): void
{
    wp_die(
        esc_html($message),
        esc_html__('Plugin activation failed', 'sdmni-api'),
        ['back_link' => true]
    );
}

function seed_records(): void
{
    $seed_path = plugin_dir_path(__FILE__) . 'seed-data.json';
    $seed_content = file_get_contents($seed_path);

    if ($seed_content === false) {
        activation_error('Berkas seed-data.json tidak dapat dibaca.');
    }

    $seed = json_decode($seed_content, true);

    if (!is_array($seed) || json_last_error() !== JSON_ERROR_NONE) {
        activation_error('Berkas seed-data.json tidak berisi JSON yang valid.');
    }

    foreach ($seed as $type => $items) {
        if ($type === 'school_profile') {
            if (!is_array($items)) {
                activation_error('Data seed profil sekolah tidak valid.');
            }
            $existing = read_record('school_profile', 'school_profile');
            if (is_wp_error($existing)) {
                activation_error('Data profil sekolah tidak dapat diperiksa.');
            }
            if ($existing === null && !insert_record('school_profile', 'school_profile', $items, null, 0)) {
                activation_error('Data awal profil sekolah tidak dapat disimpan.');
            }
            continue;
        }

        if (!is_array($items)) {
            activation_error(sprintf('Data seed "%s" tidak valid.', $type));
        }

        foreach (array_values($items) as $position => $item) {
            if (!is_array($item) || !isset($item['id']) || !is_string($item['id'])) {
                activation_error(sprintf('Item seed "%s" tidak memiliki ID yang valid.', $type));
            }

            $id = $item['id'];
            if (!preg_match('/^[A-Za-z0-9_-]{1,64}$/', $id)) {
                activation_error(sprintf('ID item seed "%s" tidak valid.', $type));
            }

            $existing = read_record($type, $id);
            if (is_wp_error($existing)) {
                activation_error(sprintf('Data seed "%s" tidak dapat diperiksa.', $type));
            }
            if ($existing !== null) {
                continue;
            }

            $slug = $type === 'news' && isset($item['slug']) ? sanitize_title($item['slug']) : null;
            if (!insert_record($type, $id, $item, $slug, $position)) {
                activation_error(sprintf('Data awal "%s" tidak dapat disimpan.', $type));
            }
        }
    }
}

function read_record(string $type, string $id)
{
    global $wpdb;

    $table = table_names()['records'];
    $wpdb->last_error = '';
    $row = $wpdb->get_row(
        $wpdb->prepare(
            "SELECT record_data FROM {$table} WHERE record_type = %s AND record_id = %s LIMIT 1",
            $type,
            $id
        )
    );

    if ($wpdb->last_error !== '') {
        return new \WP_Error('sdmni_database_error', 'Data tidak dapat dibaca dari basis data.', ['status' => 500]);
    }
    if (!$row) {
        return null;
    }

    $data = json_decode($row->record_data, true);
    if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
        return new \WP_Error('sdmni_invalid_stored_data', 'Data tersimpan tidak dapat dibaca.', ['status' => 500]);
    }

    return $data;
}

function list_records(string $type)
{
    global $wpdb;

    $table = table_names()['records'];
    $wpdb->last_error = '';
    $rows = $wpdb->get_results(
        $wpdb->prepare(
            "SELECT record_data FROM {$table}
            WHERE record_type = %s
                ORDER BY sort_order ASC, created_at DESC, record_id ASC",
            $type
        )
    );

    if ($wpdb->last_error !== '') {
        return new \WP_Error('sdmni_database_error', 'Data tidak dapat dibaca dari basis data.', ['status' => 500]);
    }

    $items = [];
    foreach ($rows as $row) {
        $data = json_decode($row->record_data, true);
        if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
            return new \WP_Error('sdmni_invalid_stored_data', 'Data tersimpan tidak dapat dibaca.', ['status' => 500]);
        }
        $items[] = $data;
    }

    return $items;
}

function insert_record(string $type, string $id, array $data, ?string $slug, int $sort_order): bool
{
    global $wpdb;

    $table = table_names()['records'];
    $encoded = wp_json_encode($data);
    if (!is_string($encoded)) {
        return false;
    }

    $now = current_time('mysql', true);
    $wpdb->last_error = '';
    if ($slug === null) {
        $query = $wpdb->prepare(
            "INSERT INTO {$table}
                (record_type, record_id, record_slug, record_data, created_at, updated_at, sort_order)
            VALUES (%s, %s, NULL, %s, %s, %s, %d)",
            $type,
            $id,
            $encoded,
            $now,
            $now,
            $sort_order
        );
    } else {
        $query = $wpdb->prepare(
            "INSERT INTO {$table}
                (record_type, record_id, record_slug, record_data, created_at, updated_at, sort_order)
            VALUES (%s, %s, %s, %s, %s, %s, %d)",
            $type,
            $id,
            $slug,
            $encoded,
            $now,
            $now,
            $sort_order
        );
    }

    return $wpdb->query($query) === 1;
}

function update_record_data(string $type, string $id, array $data, ?string $slug)
{
    global $wpdb;

    $table = table_names()['records'];
    $encoded = wp_json_encode($data);
    if (!is_string($encoded)) {
        return new \WP_Error('sdmni_invalid_json', 'Data tidak dapat disimpan dalam format JSON.', ['status' => 400]);
    }

    $wpdb->last_error = '';
    if ($slug === null) {
        $query = $wpdb->prepare(
            "UPDATE {$table}
            SET record_slug = NULL, record_data = %s, updated_at = %s
            WHERE record_type = %s AND record_id = %s",
            $encoded,
            current_time('mysql', true),
            $type,
            $id
        );
    } else {
        $query = $wpdb->prepare(
            "UPDATE {$table}
            SET record_slug = %s, record_data = %s, updated_at = %s
            WHERE record_type = %s AND record_id = %s",
            $slug,
            $encoded,
            current_time('mysql', true),
            $type,
            $id
        );
    }

    $result = $wpdb->query($query);

    if ($result === false) {
        return new \WP_Error('sdmni_database_error', 'Data tidak dapat diperbarui.', ['status' => 500]);
    }

    return $result;
}

function sanitize_content_value($value, string $key = '', int $depth = 0)
{
    if ($depth > 10) {
        return new \WP_Error('sdmni_invalid_content', 'Struktur data terlalu dalam.', ['status' => 400]);
    }

    $is_url_field = (bool) preg_match('/^(logo|foto|gambar|url)([A-Z_].*)?$/', $key);
    $is_email_field = strtolower($key) === 'email';
    if (($is_url_field || $is_email_field) && !is_string($value) && !is_null($value)) {
        return new \WP_Error('sdmni_invalid_content', 'URL dan email harus berupa teks atau null.', ['status' => 400]);
    }

    if ($key === 'unggulan' && !is_bool($value)) {
        return new \WP_Error('sdmni_invalid_content', 'Field unggulan harus berupa boolean.', ['status' => 400]);
    }

    if (is_array($value)) {
        $clean = [];
        foreach ($value as $child_key => $child) {
            $clean_child = sanitize_content_value(
                $child,
                is_string($child_key) ? $child_key : '',
                $depth + 1
            );
            if (is_wp_error($clean_child)) {
                return $clean_child;
            }
            $clean[$child_key] = $clean_child;
        }

        return $clean;
    }

    if (is_string($value)) {
        if (strlen($value) > 16384) {
            return new \WP_Error('sdmni_content_field_too_long', 'Salah satu field melebihi batas ukuran.', ['status' => 400]);
        }

        if ($is_url_field) {
            if ($value === '') {
                return '';
            }

            $url = esc_url_raw(trim($value), ['http', 'https']);
            if ($url === '') {
                return new \WP_Error(
                    'sdmni_invalid_content_url',
                    'URL gambar atau tautan harus menggunakan HTTP atau HTTPS yang valid.',
                    ['status' => 400]
                );
            }

            return $url;
        }

        if ($is_email_field && $value !== '') {
            $email = sanitize_email($value);
            if (!is_email($email)) {
                return new \WP_Error('sdmni_invalid_content_email', 'Alamat email tidak valid.', ['status' => 400]);
            }

            return $email;
        }

        return sanitize_textarea_field($value);
    }

    if (is_null($value) || is_bool($value) || is_int($value) || is_float($value)) {
        return $value;
    }

    return new \WP_Error('sdmni_invalid_content', 'Tipe data konten tidak didukung.', ['status' => 400]);
}

function request_content(\WP_REST_Request $request)
{
    if (strlen($request->get_body()) > 524288) {
        return new \WP_Error('sdmni_content_too_large', 'Ukuran data konten maksimal 512 KB.', ['status' => 413]);
    }

    $input = $request->get_json_params();
    if (!is_array($input) || $input === []) {
        return new \WP_Error('sdmni_invalid_content', 'Data harus berupa objek JSON yang tidak kosong.', ['status' => 400]);
    }

    $clean = sanitize_content_value($input);
    if (is_wp_error($clean)) {
        return $clean;
    }

    unset($clean['id'], $clean['created_at'], $clean['updated_at']);

    return $clean;
}

function merge_content(array $current, array $changes): array
{
    foreach ($changes as $key => $value) {
        if (
            is_array($value)
            && !array_is_list($value)
            && isset($current[$key])
            && is_array($current[$key])
            && !array_is_list($current[$key])
        ) {
            $current[$key] = merge_content($current[$key], $value);
        } else {
            $current[$key] = $value;
        }
    }

    return $current;
}

function validate_record(string $type, array $data)
{
    $required = [
        'teachers' => ['nama', 'jabatan'],
        'facilities' => ['nama'],
        'programs' => ['nama'],
        'extracurriculars' => ['nama'],
        'achievements' => ['judul'],
        'news' => ['judul', 'ringkasan'],
        'gallery' => ['judul'],
        'downloads' => ['judul'],
    ];

    foreach ($required[$type] ?? [] as $field) {
        if (!isset($data[$field]) || !is_string($data[$field]) || trim($data[$field]) === '') {
            return new \WP_Error(
                'sdmni_required_content_field',
                sprintf('Field "%s" wajib diisi.', $field),
                ['status' => 400]
            );
        }
    }

    if ($type === 'news' && isset($data['slug']) && !is_string($data['slug'])) {
        return new \WP_Error('sdmni_invalid_news_slug', 'Slug berita harus berupa teks.', ['status' => 400]);
    }

    return true;
}

function validate_school_profile(array $profile)
{
    foreach (['profil', 'sosialMedia'] as $object_field) {
        if (array_key_exists($object_field, $profile) && !is_array($profile[$object_field])) {
            return new \WP_Error(
                'sdmni_invalid_profile',
                sprintf('Field "%s" harus berupa objek.', $object_field),
                ['status' => 400]
            );
        }
    }

    if (isset($profile['profil'])) {
        $school_details = $profile['profil'];
        if (
            isset($school_details['sambutanKepalaSekolah'])
            && !is_array($school_details['sambutanKepalaSekolah'])
        ) {
            return new \WP_Error(
                'sdmni_invalid_profile',
                'Data sambutan kepala sekolah harus berupa objek.',
                ['status' => 400]
            );
        }

        foreach (['misi', 'tujuan', 'nilaiSekolah'] as $list_field) {
            if (array_key_exists($list_field, $school_details) && !is_array($school_details[$list_field])) {
                return new \WP_Error(
                    'sdmni_invalid_profile',
                    sprintf('Field "%s" harus berupa daftar.', $list_field),
                    ['status' => 400]
                );
            }
        }
    }

    return true;
}

function unique_news_slug(string $value, ?string $except_id = null)
{
    global $wpdb;

    $base = rtrim(substr(sanitize_title($value), 0, 191), '-');
    if ($base === '') {
        return new \WP_Error('sdmni_invalid_news_slug', 'Berita harus memiliki judul atau slug yang valid.', ['status' => 400]);
    }

    $table = table_names()['records'];
    $candidate = $base;
    $suffix = 2;

    while (true) {
        if ($except_id === null) {
            $query = $wpdb->prepare(
                "SELECT record_id FROM {$table} WHERE record_type = %s AND record_slug = %s LIMIT 1",
                'news',
                $candidate
            );
        } else {
            $query = $wpdb->prepare(
                "SELECT record_id FROM {$table}
                WHERE record_type = %s AND record_slug = %s AND record_id <> %s LIMIT 1",
                'news',
                $candidate,
                $except_id
            );
        }

        $wpdb->last_error = '';
        $existing_id = $wpdb->get_var($query);
        if ($wpdb->last_error !== '') {
            return new \WP_Error('sdmni_database_error', 'Slug berita tidak dapat diperiksa.', ['status' => 500]);
        }
        if ($existing_id === null) {
            return $candidate;
        }

        $candidate = $base . '-' . $suffix;
        $suffix++;
    }
}

function get_news_by_slug(\WP_REST_Request $request)
{
    global $wpdb;

    $slug = sanitize_title((string) $request['id']);
    if ($slug === '') {
        return new \WP_Error('sdmni_news_not_found', 'Berita tidak ditemukan.', ['status' => 404]);
    }

    $table = table_names()['records'];
    $wpdb->last_error = '';
    $row = $wpdb->get_row(
        $wpdb->prepare(
            "SELECT record_data FROM {$table} WHERE record_type = %s AND record_slug = %s LIMIT 1",
            'news',
            $slug
        )
    );

    if ($wpdb->last_error !== '') {
        return new \WP_Error('sdmni_database_error', 'Berita tidak dapat dibaca dari basis data.', ['status' => 500]);
    }
    if (!$row) {
        return new \WP_Error('sdmni_news_not_found', 'Berita tidak ditemukan.', ['status' => 404]);
    }

    $data = json_decode($row->record_data, true);
    if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
        return new \WP_Error('sdmni_invalid_stored_data', 'Data berita tersimpan tidak dapat dibaca.', ['status' => 500]);
    }

    return $data;
}

function get_school_profile()
{
    $profile = read_record('school_profile', 'school_profile');
    if (is_wp_error($profile)) {
        return $profile;
    }
    if ($profile === null) {
        return new \WP_Error('sdmni_profile_not_found', 'Profil sekolah belum tersedia.', ['status' => 404]);
    }

    return $profile;
}

function can_update_school_profile(\WP_REST_Request $request)
{
    if (!is_user_logged_in()) {
        return new \WP_Error('sdmni_auth_required', 'Silakan masuk untuk mengakses fitur ini.', ['status' => 401]);
    }

    $input = $request->get_json_params();
    if (!is_array($input) || $input === []) {
        return new \WP_Error('sdmni_invalid_content', 'Data profil harus berupa objek JSON yang tidak kosong.', ['status' => 400]);
    }

    $current = read_record('school_profile', 'school_profile');
    if (is_wp_error($current)) {
        return $current;
    }
    $current = $current ?? [];
    $profile_changed = false;
    $settings_changed = false;

    foreach ($input as $key => $value) {
        if ($key === 'id') {
            continue;
        }

        if ($key === 'profil') {
            $profile_changed = !array_key_exists($key, $current) || $current[$key] !== $value;
        } else {
            $settings_changed = !array_key_exists($key, $current) || $current[$key] !== $value;
        }
    }

    if ($profile_changed && !current_user_can('sdmni_manage_profile')) {
        return new \WP_Error('sdmni_forbidden', 'Anda tidak memiliki izin untuk mengubah profil sekolah.', ['status' => 403]);
    }
    if ($settings_changed && !current_user_can('sdmni_manage_settings')) {
        return new \WP_Error('sdmni_forbidden', 'Hanya Super Admin yang dapat mengubah pengaturan situs.', ['status' => 403]);
    }
    if (!$profile_changed && !$settings_changed && !current_user_can('sdmni_manage_profile') && !current_user_can('sdmni_manage_settings')) {
        return new \WP_Error('sdmni_forbidden', 'Anda tidak memiliki izin untuk mengubah profil sekolah.', ['status' => 403]);
    }

    return true;
}

function update_school_profile(\WP_REST_Request $request)
{
    $changes = request_content($request);
    if (is_wp_error($changes)) {
        return $changes;
    }

    $current = read_record('school_profile', 'school_profile');
    if (is_wp_error($current)) {
        return $current;
    }
    $record_missing = $current === null;
    $current = $current ?? [];
    $profile = merge_content($current, $changes);
    $valid = validate_school_profile($profile);
    if (is_wp_error($valid)) {
        return $valid;
    }

    $result = update_record_data('school_profile', 'school_profile', $profile, null);

    if (is_wp_error($result)) {
        return $result;
    }
    if ($record_missing) {
        if (!insert_record('school_profile', 'school_profile', $profile, null, 0)) {
            return new \WP_Error('sdmni_database_error', 'Profil sekolah tidak dapat disimpan.', ['status' => 500]);
        }
    }

    return $profile;
}

function create_record(\WP_REST_Request $request, string $type, string $id_prefix)
{
    global $wpdb;

    $data = request_content($request);
    if (is_wp_error($data)) {
        return $data;
    }

    $valid = validate_record($type, $data);
    if (is_wp_error($valid)) {
        return $valid;
    }

    $slug = null;
    if ($type === 'news') {
        $slug_source = isset($data['slug']) && $data['slug'] !== '' ? $data['slug'] : ($data['judul'] ?? '');
        $slug = unique_news_slug($slug_source);
        if (is_wp_error($slug)) {
            return $slug;
        }
        $data['slug'] = $slug;
    }

    $id = $id_prefix . '-' . wp_generate_uuid4();
    $data['id'] = $id;

    $sort_order = $type === 'extracurriculars' ? PHP_INT_MAX : -1;
    if (!insert_record($type, $id, $data, $slug, $sort_order)) {
        if ($type === 'news' && str_contains(strtolower($wpdb->last_error), 'duplicate')) {
            return new \WP_Error('sdmni_duplicate_news_slug', 'Slug berita sudah digunakan.', ['status' => 409]);
        }
        return new \WP_Error('sdmni_database_error', 'Konten tidak dapat disimpan.', ['status' => 500]);
    }

    return new \WP_REST_Response($data, 201);
}

function update_record(\WP_REST_Request $request, string $type)
{
    global $wpdb;

    $id = (string) $request['id'];
    if (!preg_match('/^[A-Za-z0-9_-]{1,64}$/', $id)) {
        return new \WP_Error('sdmni_invalid_content_id', 'ID konten tidak valid.', ['status' => 400]);
    }

    $current = read_record($type, $id);
    if (is_wp_error($current)) {
        return $current;
    }
    if ($current === null) {
        return new \WP_Error('sdmni_content_not_found', 'Konten tidak ditemukan.', ['status' => 404]);
    }

    $changes = request_content($request);
    if (is_wp_error($changes)) {
        return $changes;
    }

    $data = merge_content($current, $changes);
    $data['id'] = $id;
    $valid = validate_record($type, $data);
    if (is_wp_error($valid)) {
        return $valid;
    }

    $slug = null;
    if ($type === 'news') {
        $slug_source = isset($data['slug']) && $data['slug'] !== '' ? $data['slug'] : ($data['judul'] ?? '');
        $slug = unique_news_slug($slug_source, $id);
        if (is_wp_error($slug)) {
            return $slug;
        }
        $data['slug'] = $slug;
    }

    $result = update_record_data($type, $id, $data, $slug);
    if (is_wp_error($result)) {
        if ($type === 'news' && str_contains(strtolower($wpdb->last_error), 'duplicate')) {
            return new \WP_Error('sdmni_duplicate_news_slug', 'Slug berita sudah digunakan.', ['status' => 409]);
        }
        return $result;
    }

    return $data;
}

function delete_record(\WP_REST_Request $request, string $type)
{
    global $wpdb;

    $id = (string) $request['id'];
    if (!preg_match('/^[A-Za-z0-9_-]{1,64}$/', $id)) {
        return new \WP_Error('sdmni_invalid_content_id', 'ID konten tidak valid.', ['status' => 400]);
    }

    $table = table_names()['records'];
    $deleted = $wpdb->query(
        $wpdb->prepare(
            "DELETE FROM {$table} WHERE record_type = %s AND record_id = %s",
            $type,
            $id
        )
    );

    if ($deleted === false) {
        return new \WP_Error('sdmni_database_error', 'Konten tidak dapat dihapus.', ['status' => 500]);
    }
    if ($deleted === 0) {
        return new \WP_Error('sdmni_content_not_found', 'Konten tidak ditemukan.', ['status' => 404]);
    }

    return new \WP_REST_Response(['sukses' => true]);
}

function upload_image(\WP_REST_Request $request)
{
    if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
        return new \WP_Error('sdmni_upload_missing_file', 'Pilih gambar yang akan diunggah.', ['status' => 400]);
    }

    $file = $_FILES['file'];
    $upload_error = isset($file['error']) ? (int) $file['error'] : UPLOAD_ERR_NO_FILE;

    if ($upload_error !== UPLOAD_ERR_OK) {
        $status = in_array($upload_error, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) ? 413 : 400;
        return new \WP_Error('sdmni_upload_failed', 'File gambar gagal diterima oleh server.', ['status' => $status]);
    }

    $temporary_path = isset($file['tmp_name']) && is_string($file['tmp_name']) ? $file['tmp_name'] : '';
    $file_size = $temporary_path !== '' && is_file($temporary_path) ? filesize($temporary_path) : false;
    if (!is_int($file_size) || $file_size <= 0) {
        return new \WP_Error('sdmni_upload_invalid_file', 'File gambar tidak valid.', ['status' => 400]);
    }
    if ($file_size > 2 * 1024 * 1024) {
        return new \WP_Error('sdmni_upload_too_large', 'Ukuran gambar maksimal 2 MB.', ['status' => 413]);
    }

    $allowed_mimes = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    $mime = is_array($image) && isset($image['mime']) ? $image['mime'] : '';
    $file_name = isset($file['name']) && is_string($file['name']) ? sanitize_file_name($file['name']) : '';
    $file_type = wp_check_filetype_and_ext($temporary_path, $file_name, [
        'jpg|jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
    ]);
    $mime = $file_type['type'] ?? '';

    if (!isset($allowed_mimes[$mime]) || empty($file_type['ext'])) {
        return new \WP_Error('sdmni_upload_invalid_type', 'Hanya gambar JPG, PNG, atau WebP yang diizinkan.', ['status' => 415]);
    }

    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/media.php';
    require_once ABSPATH . 'wp-admin/includes/image.php';

    $_FILES['file']['name'] = $file_name;
    $attachment_id = media_handle_upload(
        'file',
        0,
        [],
        [
            'test_form' => false,
            'mimes' => [
                'jpg|jpeg' => 'image/jpeg',
                'png' => 'image/png',
                'webp' => 'image/webp',
            ],
        ]
    );

    if (is_wp_error($attachment_id)) {
        return new \WP_Error('sdmni_upload_failed', 'Gambar tidak dapat disimpan ke Media Library.', ['status' => 500]);
    }

    $url = wp_get_attachment_url($attachment_id);
    if (!is_string($url) || $url === '') {
        return new \WP_Error('sdmni_upload_url_missing', 'Gambar tersimpan tetapi URL Media Library tidak tersedia.', ['status' => 500]);
    }

    return new \WP_REST_Response([
        'id' => (int) $attachment_id,
        'url' => esc_url_raw($url),
    ], 201);
}

function public_submission_throttle(string $scope, int $limit)
{
    $window_seconds = HOUR_IN_SECONDS;
    $limited = consume_rate_limit($scope . '-ip', request_identity(), $limit, $window_seconds);

    if (is_wp_error($limited)) {
        return $limited;
    }
    if ($limited) {
        return rate_limit_response($window_seconds);
    }

    return true;
}

function get_ppdb_info()
{
    $info = read_record('ppdb_info', 'ppdb_info');
    if (is_wp_error($info)) {
        return $info;
    }
    if ($info === null) {
        return new \WP_Error('sdmni_ppdb_info_not_found', 'Informasi PPDB belum tersedia.', ['status' => 404]);
    }

    return $info;
}

function validate_ppdb_info(array $info)
{
    foreach (['tahunAjaran', 'statusPendaftaran', 'kuota', 'biayaPendaftaran'] as $field) {
        if (array_key_exists($field, $info) && !is_string($info[$field])) {
            return new \WP_Error('sdmni_invalid_ppdb_info', sprintf('Field "%s" harus berupa teks.', $field), ['status' => 400]);
        }
    }

    $allowed_statuses = ['', 'Dibuka', 'Segera Dibuka', 'Ditutup'];
    if (isset($info['statusPendaftaran']) && !in_array($info['statusPendaftaran'], $allowed_statuses, true)) {
        return new \WP_Error('sdmni_invalid_ppdb_status', 'Status PPDB tidak valid.', ['status' => 400]);
    }

    foreach (['jadwalPenting', 'persyaratan', 'alurPendaftaran'] as $field) {
        if (array_key_exists($field, $info) && (!is_array($info[$field]) || !array_is_list($info[$field]))) {
            return new \WP_Error('sdmni_invalid_ppdb_info', sprintf('Field "%s" harus berupa daftar.', $field), ['status' => 400]);
        }
    }

    foreach ($info['jadwalPenting'] ?? [] as $item) {
        if (
            !is_array($item)
            || !isset($item['tahap'], $item['tanggal'])
            || !is_string($item['tahap'])
            || !is_string($item['tanggal'])
        ) {
            return new \WP_Error('sdmni_invalid_ppdb_schedule', 'Setiap jadwal harus memiliki tahap dan tanggal berupa teks.', ['status' => 400]);
        }
    }

    foreach ($info['persyaratan'] ?? [] as $item) {
        if (!is_string($item)) {
            return new \WP_Error('sdmni_invalid_ppdb_requirement', 'Setiap persyaratan harus berupa teks.', ['status' => 400]);
        }
    }

    foreach ($info['alurPendaftaran'] ?? [] as $item) {
        if (
            !is_array($item)
            || !isset($item['judul'], $item['deskripsi'])
            || !is_string($item['judul'])
            || !is_string($item['deskripsi'])
        ) {
            return new \WP_Error('sdmni_invalid_ppdb_flow', 'Setiap alur harus memiliki judul dan deskripsi berupa teks.', ['status' => 400]);
        }
    }

    if (array_key_exists('kontakPanitia', $info)) {
        if (!is_array($info['kontakPanitia'])) {
            return new \WP_Error('sdmni_invalid_ppdb_contact', 'Kontak panitia harus berupa objek.', ['status' => 400]);
        }
        foreach (['nama', 'whatsapp', 'email'] as $field) {
            if (array_key_exists($field, $info['kontakPanitia']) && !is_string($info['kontakPanitia'][$field])) {
                return new \WP_Error('sdmni_invalid_ppdb_contact', 'Field kontak panitia harus berupa teks.', ['status' => 400]);
            }
        }
    }

    return true;
}

function update_ppdb_info(\WP_REST_Request $request)
{
    $changes = request_content($request);
    if (is_wp_error($changes)) {
        return $changes;
    }

    $current = read_record('ppdb_info', 'ppdb_info');
    if (is_wp_error($current)) {
        return $current;
    }

    $record_missing = $current === null;
    $info = merge_content($current ?? [], $changes);
    $valid = validate_ppdb_info($info);
    if (is_wp_error($valid)) {
        return $valid;
    }

    if ($record_missing) {
        if (!insert_record('ppdb_info', 'ppdb_info', $info, null, 0)) {
            return new \WP_Error('sdmni_database_error', 'Informasi PPDB tidak dapat disimpan.', ['status' => 500]);
        }
    } else {
        $updated = update_record_data('ppdb_info', 'ppdb_info', $info, null);
        if (is_wp_error($updated)) {
            return $updated;
        }
    }

    return $info;
}

function validated_form_input(\WP_REST_Request $request, array $allowed_fields, int $maximum_bytes)
{
    if (strlen($request->get_body()) > $maximum_bytes) {
        return new \WP_Error('sdmni_form_too_large', 'Ukuran formulir melebihi batas.', ['status' => 413]);
    }

    $input = $request->get_json_params();
    if (!is_array($input) || $input === []) {
        return new \WP_Error('sdmni_invalid_form', 'Formulir harus berupa objek JSON.', ['status' => 400]);
    }

    if (array_diff(array_keys($input), $allowed_fields)) {
        return new \WP_Error('sdmni_invalid_form', 'Formulir berisi field yang tidak diizinkan.', ['status' => 400]);
    }

    return $input;
}

function clean_form_text(array $input, string $field, bool $required, int $maximum_bytes, bool $multiline = false)
{
    if (!array_key_exists($field, $input)) {
        $value = '';
    } elseif (!is_string($input[$field])) {
        return new \WP_Error('sdmni_invalid_form_field', sprintf('Field "%s" harus berupa teks.', $field), ['status' => 400]);
    } else {
        $value = trim($input[$field]);
    }

    $clean = $multiline ? sanitize_textarea_field($value) : sanitize_text_field($value);

    if (($required && $clean === '') || strlen($clean) > $maximum_bytes) {
        return new \WP_Error(
            'sdmni_invalid_form_field',
            sprintf('Field "%s" wajib diisi dan tidak boleh melebihi batas panjang.', $field),
            ['status' => 400]
        );
    }

    return $clean;
}

function valid_email_field(string $email, bool $required)
{
    if ($email === '' && !$required) {
        return '';
    }

    $clean = sanitize_email($email);
    if (!is_email($clean) || strlen($clean) > 254) {
        return new \WP_Error('sdmni_invalid_form_email', 'Format email tidak valid.', ['status' => 400]);
    }

    return $clean;
}

function create_registration(\WP_REST_Request $request)
{
    global $wpdb;

    $throttle = public_submission_throttle('ppdb', 10);
    if (is_wp_error($throttle) || $throttle instanceof \WP_REST_Response) {
        return $throttle;
    }

    $input = validated_form_input(
        $request,
        [
            'namaCalonSiswa',
            'jenisKelamin',
            'tempatLahir',
            'tanggalLahir',
            'asalTkRa',
            'namaOrangTua',
            'nomorTelepon',
            'email',
            'alamat',
            'catatan',
            'setujuDataBenar',
        ],
        16384
    );
    if (is_wp_error($input)) {
        return $input;
    }

    $limits = [
        'namaCalonSiswa' => [true, 191, false],
        'jenisKelamin' => [true, 16, false],
        'tempatLahir' => [true, 191, false],
        'tanggalLahir' => [true, 10, false],
        'asalTkRa' => [false, 191, false],
        'namaOrangTua' => [true, 191, false],
        'nomorTelepon' => [true, 32, false],
        'email' => [false, 254, false],
        'alamat' => [true, 2000, true],
        'catatan' => [false, 2000, true],
    ];

    $data = [];
    foreach ($limits as $field => [$required, $maximum_bytes, $multiline]) {
        $value = clean_form_text($input, $field, $required, $maximum_bytes, $multiline);
        if (is_wp_error($value)) {
            return $value;
        }
        $data[$field] = $value;
    }

    if (strlen($data['namaCalonSiswa']) < 3) {
        return new \WP_Error('sdmni_invalid_student_name', 'Nama calon siswa minimal 3 karakter.', ['status' => 400]);
    }
    if (strlen($data['alamat']) < 10) {
        return new \WP_Error('sdmni_invalid_student_address', 'Alamat calon siswa minimal 10 karakter.', ['status' => 400]);
    }
    if (!in_array($data['jenisKelamin'], ['Laki-laki', 'Perempuan'], true)) {
        return new \WP_Error('sdmni_invalid_student_gender', 'Jenis kelamin tidak valid.', ['status' => 400]);
    }
    if (!preg_match('/^\d{9,15}$/', preg_replace('/\D+/', '', $data['nomorTelepon']))) {
        return new \WP_Error('sdmni_invalid_form_phone', 'Nomor telepon harus memiliki 9–15 digit.', ['status' => 400]);
    }
    $data['nomorTelepon'] = preg_replace('/\D+/', '', $data['nomorTelepon']);

    $email = valid_email_field($data['email'], false);
    if (is_wp_error($email)) {
        return $email;
    }
    $data['email'] = $email;

    $birth_date = \DateTimeImmutable::createFromFormat('!Y-m-d', $data['tanggalLahir'], wp_timezone());
    $date_errors = \DateTimeImmutable::getLastErrors();
    if (
        !$birth_date
        || ($date_errors !== false && ($date_errors['warning_count'] > 0 || $date_errors['error_count'] > 0))
        || $birth_date->format('Y-m-d') !== $data['tanggalLahir']
        || $birth_date > new \DateTimeImmutable('today', wp_timezone())
    ) {
        return new \WP_Error('sdmni_invalid_birth_date', 'Tanggal lahir harus berupa tanggal YYYY-MM-DD yang valid dan tidak di masa depan.', ['status' => 400]);
    }

    if (!isset($input['setujuDataBenar']) || $input['setujuDataBenar'] !== true) {
        return new \WP_Error('sdmni_consent_required', 'Persetujuan kebenaran data wajib diberikan.', ['status' => 400]);
    }

    $id = 'pendaftar-' . wp_generate_uuid4();
    $code = 'PPDB-' . wp_date('ymd') . '-' . strtoupper(substr(str_replace('-', '', wp_generate_uuid4()), 0, 6));
    $data['id'] = $id;
    $data['kodePendaftaran'] = $code;
    $data['status'] = 'Baru';
    $data['tanggalDaftar'] = current_time('Y-m-d');

    $encoded = wp_json_encode($data);
    if (!is_string($encoded)) {
        return new \WP_Error('sdmni_invalid_registration', 'Data pendaftaran tidak dapat disimpan.', ['status' => 400]);
    }

    $table = table_names()['registrations'];
    $result = $wpdb->query(
        $wpdb->prepare(
            "INSERT INTO {$table}
                (id, registration_code, status, registration_data, created_at, updated_at)
            VALUES (%s, %s, %s, %s, %s, %s)",
            $id,
            $code,
            'Baru',
            $encoded,
            current_time('mysql', true),
            current_time('mysql', true)
        )
    );

    if ($result !== 1) {
        return new \WP_Error('sdmni_registration_save_failed', 'Pendaftaran tidak dapat disimpan. Silakan coba kembali.', ['status' => 500]);
    }

    return new \WP_REST_Response([
        'sukses' => true,
        'kodePendaftaran' => $code,
        'pesan' => 'Pendaftaran berhasil dikirim. Simpan kode pendaftaran untuk keperluan tindak lanjut.',
    ], 201);
}

function list_registrations()
{
    global $wpdb;

    $table = table_names()['registrations'];
    $wpdb->last_error = '';
    $rows = $wpdb->get_results(
        "SELECT registration_data FROM {$table} ORDER BY created_at DESC, id DESC"
    );

    if ($wpdb->last_error !== '') {
        return new \WP_Error('sdmni_database_error', 'Data pendaftar tidak dapat dibaca.', ['status' => 500]);
    }

    $registrations = [];
    foreach ($rows as $row) {
        $data = json_decode($row->registration_data, true);
        if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
            return new \WP_Error('sdmni_invalid_stored_registration', 'Data pendaftar tersimpan tidak dapat dibaca.', ['status' => 500]);
        }
        $registrations[] = $data;
    }

    return $registrations;
}

function update_registration(\WP_REST_Request $request)
{
    global $wpdb;

    $input = $request->get_json_params();
    if (!is_array($input) || array_keys($input) !== ['status'] || !is_string($input['status'])) {
        return new \WP_Error('sdmni_invalid_registration_update', 'Hanya field status yang dapat diperbarui.', ['status' => 400]);
    }

    $allowed_statuses = ['Baru', 'Diverifikasi', 'Diterima', 'Ditolak'];
    if (!in_array($input['status'], $allowed_statuses, true)) {
        return new \WP_Error('sdmni_invalid_registration_status', 'Status pendaftaran tidak valid.', ['status' => 400]);
    }

    $id = (string) $request['id'];
    $table = table_names()['registrations'];
    $wpdb->last_error = '';
    $row = $wpdb->get_row(
        $wpdb->prepare("SELECT registration_data FROM {$table} WHERE id = %s LIMIT 1", $id)
    );

    if ($wpdb->last_error !== '') {
        return new \WP_Error('sdmni_database_error', 'Data pendaftar tidak dapat dibaca.', ['status' => 500]);
    }
    if (!$row) {
        return new \WP_Error('sdmni_registration_not_found', 'Data pendaftar tidak ditemukan.', ['status' => 404]);
    }

    $data = json_decode($row->registration_data, true);
    if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
        return new \WP_Error('sdmni_invalid_stored_registration', 'Data pendaftar tersimpan tidak dapat dibaca.', ['status' => 500]);
    }

    $data['status'] = $input['status'];
    $encoded = wp_json_encode($data);
    if (!is_string($encoded)) {
        return new \WP_Error('sdmni_invalid_stored_registration', 'Data pendaftar tidak dapat diperbarui.', ['status' => 500]);
    }

    $result = $wpdb->query(
        $wpdb->prepare(
            "UPDATE {$table} SET status = %s, registration_data = %s, updated_at = %s WHERE id = %s",
            $input['status'],
            $encoded,
            current_time('mysql', true),
            $id
        )
    );

    if ($result === false) {
        return new \WP_Error('sdmni_database_error', 'Status pendaftar tidak dapat diperbarui.', ['status' => 500]);
    }

    return $data;
}

function delete_registration(\WP_REST_Request $request)
{
    global $wpdb;

    $table = table_names()['registrations'];
    $deleted = $wpdb->query(
        $wpdb->prepare("DELETE FROM {$table} WHERE id = %s", (string) $request['id'])
    );

    if ($deleted === false) {
        return new \WP_Error('sdmni_database_error', 'Data pendaftar tidak dapat dihapus.', ['status' => 500]);
    }
    if ($deleted === 0) {
        return new \WP_Error('sdmni_registration_not_found', 'Data pendaftar tidak ditemukan.', ['status' => 404]);
    }

    return new \WP_REST_Response(['sukses' => true]);
}

function create_message(\WP_REST_Request $request)
{
    global $wpdb;

    $throttle = public_submission_throttle('contact', 10);
    if (is_wp_error($throttle) || $throttle instanceof \WP_REST_Response) {
        return $throttle;
    }

    $input = validated_form_input(
        $request,
        ['nama', 'email', 'nomorTelepon', 'subjek', 'pesan'],
        8192
    );
    if (is_wp_error($input)) {
        return $input;
    }

    $data = [];
    foreach ([
        'nama' => [true, 191, false],
        'email' => [true, 254, false],
        'nomorTelepon' => [false, 32, false],
        'subjek' => [true, 191, false],
        'pesan' => [true, 4000, true],
    ] as $field => [$required, $maximum_bytes, $multiline]) {
        $value = clean_form_text($input, $field, $required, $maximum_bytes, $multiline);
        if (is_wp_error($value)) {
            return $value;
        }
        $data[$field] = $value;
    }

    if (strlen($data['nama']) < 2) {
        return new \WP_Error('sdmni_invalid_contact_name', 'Nama minimal 2 karakter.', ['status' => 400]);
    }
    if (strlen($data['pesan']) < 10) {
        return new \WP_Error('sdmni_invalid_contact_message', 'Pesan minimal 10 karakter.', ['status' => 400]);
    }

    $email = valid_email_field($data['email'], true);
    if (is_wp_error($email)) {
        return $email;
    }
    $data['email'] = $email;

    if ($data['nomorTelepon'] !== '') {
        $digits = preg_replace('/\D+/', '', $data['nomorTelepon']);
        if (!preg_match('/^\d{9,15}$/', $digits)) {
            return new \WP_Error('sdmni_invalid_contact_phone', 'Nomor telepon harus memiliki 9–15 digit.', ['status' => 400]);
        }
        $data['nomorTelepon'] = $digits;
    }

    $id = 'pesan-' . wp_generate_uuid4();
    $data['id'] = $id;
    $data['dibaca'] = false;
    $data['tanggalKirim'] = current_time('Y-m-d');
    $encoded = wp_json_encode($data);
    if (!is_string($encoded)) {
        return new \WP_Error('sdmni_invalid_contact_message', 'Pesan tidak dapat disimpan.', ['status' => 400]);
    }

    $table = table_names()['messages'];
    $result = $wpdb->query(
        $wpdb->prepare(
            "INSERT INTO {$table} (id, is_read, message_data, created_at, updated_at)
            VALUES (%s, %d, %s, %s, %s)",
            $id,
            0,
            $encoded,
            current_time('mysql', true),
            current_time('mysql', true)
        )
    );

    if ($result !== 1) {
        return new \WP_Error('sdmni_contact_save_failed', 'Pesan tidak dapat dikirim. Silakan coba kembali.', ['status' => 500]);
    }

    return new \WP_REST_Response([
        'sukses' => true,
        'pesan' => 'Pesan berhasil dikirim. Terima kasih telah menghubungi sekolah.',
    ], 201);
}

function list_messages()
{
    global $wpdb;

    $table = table_names()['messages'];
    $wpdb->last_error = '';
    $rows = $wpdb->get_results(
        "SELECT message_data FROM {$table} ORDER BY created_at DESC, id DESC"
    );

    if ($wpdb->last_error !== '') {
        return new \WP_Error('sdmni_database_error', 'Pesan tidak dapat dibaca.', ['status' => 500]);
    }

    $messages = [];
    foreach ($rows as $row) {
        $data = json_decode($row->message_data, true);
        if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
            return new \WP_Error('sdmni_invalid_stored_message', 'Pesan tersimpan tidak dapat dibaca.', ['status' => 500]);
        }
        $messages[] = $data;
    }

    return $messages;
}

function update_message(\WP_REST_Request $request)
{
    global $wpdb;

    $input = $request->get_json_params();
    if (!is_array($input) || array_keys($input) !== ['dibaca'] || !is_bool($input['dibaca'])) {
        return new \WP_Error('sdmni_invalid_message_update', 'Field dibaca harus berupa boolean.', ['status' => 400]);
    }

    $id = (string) $request['id'];
    $table = table_names()['messages'];
    $wpdb->last_error = '';
    $row = $wpdb->get_row(
        $wpdb->prepare("SELECT message_data FROM {$table} WHERE id = %s LIMIT 1", $id)
    );

    if ($wpdb->last_error !== '') {
        return new \WP_Error('sdmni_database_error', 'Pesan tidak dapat dibaca.', ['status' => 500]);
    }
    if (!$row) {
        return new \WP_Error('sdmni_message_not_found', 'Pesan tidak ditemukan.', ['status' => 404]);
    }

    $data = json_decode($row->message_data, true);
    if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
        return new \WP_Error('sdmni_invalid_stored_message', 'Pesan tersimpan tidak dapat dibaca.', ['status' => 500]);
    }

    $data['dibaca'] = $input['dibaca'];
    $encoded = wp_json_encode($data);
    if (!is_string($encoded)) {
        return new \WP_Error('sdmni_invalid_stored_message', 'Pesan tidak dapat diperbarui.', ['status' => 500]);
    }

    $result = $wpdb->query(
        $wpdb->prepare(
            "UPDATE {$table} SET is_read = %d, message_data = %s, updated_at = %s WHERE id = %s",
            $input['dibaca'] ? 1 : 0,
            $encoded,
            current_time('mysql', true),
            $id
        )
    );

    if ($result === false) {
        return new \WP_Error('sdmni_database_error', 'Status pesan tidak dapat diperbarui.', ['status' => 500]);
    }

    return $data;
}

function delete_message(\WP_REST_Request $request)
{
    global $wpdb;

    $table = table_names()['messages'];
    $deleted = $wpdb->query(
        $wpdb->prepare("DELETE FROM {$table} WHERE id = %s", (string) $request['id'])
    );

    if ($deleted === false) {
        return new \WP_Error('sdmni_database_error', 'Pesan tidak dapat dihapus.', ['status' => 500]);
    }
    if ($deleted === 0) {
        return new \WP_Error('sdmni_message_not_found', 'Pesan tidak ditemukan.', ['status' => 404]);
    }

    return new \WP_REST_Response(['sukses' => true]);
}
