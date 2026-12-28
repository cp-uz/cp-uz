import { lazy, Suspense } from 'react';
import { pageScrollId } from 'shared/lib/page-scroll';
import { AlgorithmBackdrop } from 'shared/ui/AlgorithmVisual';
import { EngagementSyncStatus } from 'modules/engagement/sync-status';

import { MainSection, LayoutSection } from './core';
import { LearningHeader } from './learning/LearningHeader';
import { LearningFooter } from './learning/LearningFooter';
import { useLearningLayout } from './learning/use-learning-layout';

const SearchDialog = lazy(() => import('./SearchDialog'));
const MobileNavigation = lazy(() =>
  import('./learning/MobileNavigation').then((module) => ({ default: module.MobileNavigation }))
);
const AccountMenu = lazy(() =>
  import('./learning/AccountMenu').then((module) => ({ default: module.AccountMenu }))
);
const ReadingSettingsPanel = lazy(() =>
  import('./learning/ReadingSettingsPanel').then((module) => ({
    default: module.ReadingSettingsPanel,
  }))
);
const GuestUpgradeDialog = lazy(() =>
  import('modules/auth/guest-upgrade-dialog').then((module) => ({
    default: module.GuestUpgradeDialog,
  }))
);

export function LearningLayout({ children }: { children: React.ReactNode }) {
  const controls = useLearningLayout();
  return (
    <LayoutSection headerSection={<LearningHeader controls={controls} />} sx={{ height: '100dvh' }}>
      <div id={pageScrollId} role="region" aria-label="Sahifa mazmuni" tabIndex={0}>
        <MainSection id="main-content" sx={{ position: 'relative', isolation: 'isolate' }}>
          <AlgorithmBackdrop />
          <EngagementSyncStatus />
          {children}
        </MainSection>
        <LearningFooter />
      </div>
      <Suspense fallback={null}>
        {controls.mobileOpen && <MobileNavigation controls={controls} />}
        {controls.identityAnchorEl && <AccountMenu controls={controls} />}
        {controls.fontAnchorEl && <ReadingSettingsPanel controls={controls} />}
        {controls.guestUpgradeOpen && (
          <GuestUpgradeDialog open onClose={() => controls.setGuestUpgradeOpen(false)} />
        )}
        {controls.searchOpen && <SearchDialog open onClose={() => controls.setSearchOpen(false)} />}
      </Suspense>
    </LayoutSection>
  );
}
