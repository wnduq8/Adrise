/**
 * Superadmin 시드 스크립트
 *
 * 사용법:
 *   1. 비밀번호 해시 생성:
 *      node -e "require('bcryptjs').hash('YOUR_PASSWORD', 10).then(console.log)"
 *
 *   2. 아래 SQL의 password_hash를 생성된 해시로 교체
 *
 *   3. 로컬 실행:
 *      wrangler d1 execute adrise-marketing-db --local --command "INSERT INTO ..."
 *
 *   4. 리모트 실행:
 *      wrangler d1 execute adrise-marketing-db --remote --command "INSERT INTO ..."
 */

const SEED_SQL = `
INSERT INTO adrise_users (user_id, email, name, password_hash, role, owner_id, is_active)
VALUES (
  'superadmin-001',
  'wnduq8@gmail.com',
  'Super Admin',
  '$2a$10$REPLACE_WITH_ACTUAL_HASH',
  'superadmin',
  NULL,
  1
)
ON CONFLICT (email) DO NOTHING;
`

console.log('=== Superadmin Seed SQL ===')
console.log(SEED_SQL)
console.log('=== Instructions ===')
console.log('1. Generate hash: node -e "require(\'bcryptjs\').hash(\'YOUR_PASSWORD\', 10).then(console.log)"')
console.log('2. Replace $2a$10$REPLACE_WITH_ACTUAL_HASH with the generated hash')
console.log('3. Run: wrangler d1 execute adrise-marketing-db --local --command "<SQL>"')
