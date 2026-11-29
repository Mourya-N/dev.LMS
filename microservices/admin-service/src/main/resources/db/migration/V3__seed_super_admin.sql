-- Insert initial organization
INSERT INTO organizations (id, name, domain, license_type, max_admins, max_students, is_active)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'SkyllX Global',
    'skyllx.com',
    'ENTERPRISE',
    10,
    1000,
    TRUE
);

-- Insert SUPER_ADMIN (bcrypt of 'superadmin123')
INSERT INTO admins (id, name, email, password, phone_number, role, organization_id, organization_name, is_approved)
VALUES (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'Super Admin',
    'superadmin@skyllx.com',
    '$2b$12$NBHInoct5u/jGA/P9hCIDOTYKFPCrL2WbOIUXJrXvSDmyOMnw9nxi',
    '9999999999',
    'SUPER_ADMIN',
    '11111111-1111-1111-1111-111111111111',
    'SkyllX Global',
    TRUE
);
