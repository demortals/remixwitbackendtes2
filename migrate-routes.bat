@echo off
echo ========================================
echo Migrating Routes from src.old to src
echo ========================================
echo.

cd server

echo [1/3] Copying route files...
copy src.old\routes\products.ts src\routes\products.ts
copy src.old\routes\orders.ts src\routes\orders.ts
copy src.old\routes\coupons.ts src\routes\coupons.ts
copy src.old\routes\faqs.ts src\routes\faqs.ts
copy src.old\routes\notifications.ts src\routes\notifications.ts
copy src.old\routes\payments.ts src\routes\payments.ts
copy src.old\routes\webhooks.ts src\routes\webhooks.ts
copy src.old\routes\rewards.ts src\routes\rewards.ts
copy src.old\routes\files.ts src\routes\files.ts

echo.
echo [2/3] Creating services directory...
if not exist src\services mkdir src\services

echo.
echo [3/3] Copying service files...
copy src.old\services\maileroo.ts src\services\maileroo.ts
copy src.old\services\oxapay.ts src\services\oxapay.ts

echo.
echo ========================================
echo Migration Complete!
echo ========================================
echo.
echo Copied routes:
echo   - products.ts
echo   - orders.ts
echo   - coupons.ts
echo   - faqs.ts
echo   - notifications.ts
echo   - payments.ts
echo   - webhooks.ts
echo   - rewards.ts
echo   - files.ts
echo.
echo Copied services:
echo   - maileroo.ts
echo   - oxapay.ts
echo.
echo Next steps:
echo 1. Review copied files for any needed updates
echo 2. Run: npm install
echo 3. Run: npm run build
echo 4. Test: docker-compose up -d
echo ========================================
pause