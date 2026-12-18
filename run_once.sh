#!/usr/bin/env bash

cd ~/project/school-lms-web

# 1. Move the four files to where the code expects them
mkdir -p src/components/platform
mv src/app/components/PasswordField.tsx src/components/
mv src/app/components/PasswordForm.tsx src/components/
mv src/app/components/Segmented.tsx src/components/
mv src/app/components/platform/SchoolsPanel.tsx src/components/platform/

# 2. Remove the duplicates (the leftover ui.tsx is identical to the real one)
rm -r src/app/components
rm src/app/not-foud.tsx
rm -r src/app/session/refresh/end

# 3. Check
rm -rf .next
npx tsc --noEmit && echo "TYPES OK"
npm run lint
ls postcss.config.mjs; grep -n "tailwind" package.json