import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { EsgDataEntryPage, EsgValidationPage } from '../areas/nexus/EsgPages'
import { AdminMenuPage, DataEntryLandingPage, MainMenuPage, ProfilePage } from '../areas/nexus/MenuPages'
import { NexusShell } from '../areas/nexus/NexusShell'
import { nexusHome } from '../areas/nexus/paths'
import { PortalShell } from '../areas/portal/PortalShell'
import { portalPages } from '../areas/portal/portalPages'
import { AnalysePage, BespokePage, DatasetsPage, ReportPage, SummaryPage, VfmPage } from '../areas/reporting/pages'
import { ReportingShell } from '../areas/reporting/ReportingShell'
import { NotFoundPage } from '../pages/NotFoundPage'
import { AppShell } from './AppShell'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Portal: data.housemark.co.uk */}
        <Route path="/portal" element={<PortalShell />}>
          {portalPages.map(({ path, Component }) =>
            path === '' ? (
              <Route key="index" index element={<Component />} />
            ) : (
              <Route key={path} path={path.slice(1)} element={<Component />} />
            ),
          )}
        </Route>

        {/* Nexus: nexus.housemark.co.uk, same route shape as the live app */}
        <Route path="/nexus" element={<NexusShell />}>
          <Route index element={<Navigate to={nexusHome} replace />} />
          <Route path="organisation/:organisationId/year/:year">
            <Route index element={<MainMenuPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="admin" element={<AdminMenuPage />} />
            <Route path="data-entry" element={<DataEntryLandingPage />} />
            <Route path="data-entry/ESG" element={<EsgDataEntryPage />} />
            <Route path="data-entry/ESG/validation" element={<EsgValidationPage />} />
          </Route>
          <Route path="*" element={<Navigate to={nexusHome} replace />} />
        </Route>

        {/* Reporting: reporting.housemark.co.uk. The period (quarterly or annual) is part of the URL */}
        <Route path="/reporting" element={<Navigate to="/reporting/quarterly/summary" replace />} />
        <Route path="/reporting/:period" element={<ReportingShell />}>
          <Route index element={<Navigate to="summary" replace />} />
          <Route path="summary" element={<SummaryPage />} />
          {/* Indicators moved into Datasets; old links still land on it. */}
          <Route path="indicators" element={<Navigate to="../datasets?view=indicators" replace />} />
          <Route path="vfm" element={<VfmPage />} />
          <Route path="bespoke" element={<BespokePage />} />
          <Route path="report" element={<ReportPage />} />
          <Route path="analyse" element={<AnalysePage />} />
          <Route path="datasets" element={<DatasetsPage />} />
          <Route path="*" element={<Navigate to="summary" replace />} />
        </Route>

        {/* The app opens on the portal */}
        <Route index element={<Navigate to="/portal" replace />} />

        {/* Neutral not-found */}
        <Route element={<AppShell />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
