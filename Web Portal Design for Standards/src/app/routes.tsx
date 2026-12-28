import { createBrowserRouter } from "react-router";
import { Navigate } from "react-router";
import Layout from "./components/Layout.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import HomePage from "./pages/HomePage.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import RegisterPage from "./pages/RegisterPage.tsx";
import StandardsPage from "./pages/StandardsPage.tsx";
import CategoriesPage from "./pages/CategoriesPage.tsx";
import PricingPage from "./pages/PricingPage.tsx";
import AccountPage from "./pages/AccountPage.tsx";
import StandardDetailPage from "./pages/StandardDetailPage.tsx";
import NotFoundPage from "./pages/NotFoundPage.tsx";
import PlansPage from "./pages/PlansPage.tsx";
import MonAbonnementPage from "./pages/MonAbonnementPage.tsx";
import MesConsultationsPage from "./pages/MesConsultationsPage.tsx";
import CategoryPage from "./pages/CategoryPage.tsx";
import AdminShell from "../admin/AdminShell";
import NormesList from "../admin/pages/NormesList";
import DashboardStats from "../admin/pages/DashboardStats";
import NormeForm from "../admin/pages/NormeForm";
import NormeShow from "../admin/pages/NormeShow";
import ComplementDeNormeList from "../admin/pages/ComplementDeNormeList";
import ComplementDeNormeForm from "../admin/pages/ComplementDeNormeForm";
import UsersList from "../admin/pages/UsersList";
import UserForm from "../admin/pages/UserForm";
import PlansList from "../admin/pages/PlansList";
import AbonnementsList from "../admin/pages/AbonnementsList";
import AbonnementForm from "../admin/pages/AbonnementForm";
import PaiementsList from "../admin/pages/PaiementsList";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      { path: "login",      Component: LoginPage },
      { path: "register",   Component: RegisterPage },
      { path: "categories", Component: CategoriesPage },
      { path: "categories/:branchId", Component: CategoryPage },
      { path: "abonnements", Component: PricingPage },
      { path: "plans",      Component: PlansPage },
      {
        path: "mon-abonnement",
        Component: () => (
          <ProtectedRoute>
            <MonAbonnementPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "mes-consultations",
        Component: () => (
          <ProtectedRoute>
            <MesConsultationsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "compte",
        Component: () => (
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        ),
      },
      // Legacy admin redirects
      { path: "admin",    Component: () => <Navigate to="/gestion" replace /> },
      { path: "admin/*",  Component: () => <Navigate to="/gestion" replace /> },
      { path: "lookups/*", Component: () => <Navigate to="/gestion/complement-de-norme/STATUT" replace /> },
      // Admin
      {
        path: "gestion",
        Component: () => (
          <ProtectedRoute requireAdmin>
            <AdminShell />
          </ProtectedRoute>
        ),
        children: [
          { index: true,                      Component: DashboardStats },
          { path: "dashboard",                Component: DashboardStats },
          { path: "normes",                   Component: NormesList },
          { path: "normes/new",               Component: NormeForm },
          { path: "normes/:id",               Component: NormeForm },
          { path: "normes/:id/show",          Component: NormeShow },
          { path: "complement-de-norme",      Component: () => <Navigate to="/gestion/complement-de-norme/STATUT" replace /> },
          { path: "complement-de-norme/:type",     Component: ComplementDeNormeList },
          { path: "complement-de-norme/:type/new", Component: ComplementDeNormeForm },
          { path: "complement-de-norme/:type/:id", Component: ComplementDeNormeForm },
          { path: "utilisateurs",             Component: UsersList },
          { path: "utilisateurs/new",         Component: UserForm },
          { path: "utilisateurs/:id",         Component: UserForm },
          { path: "plans",                    Component: PlansList },
          { path: "abonnements",              Component: AbonnementsList },
          { path: "abonnements/new",          Component: AbonnementForm },
          { path: "abonnements/:id",          Component: AbonnementForm },
          { path: "paiements",                Component: PaiementsList },
        ],
      },
      // Catalogue (public)
      { path: "standards",      Component: StandardsPage },
      { path: "standard/:id",   Component: StandardDetailPage },
      { path: "catalogue",      Component: StandardsPage },
      { path: "catalogue/:id",  Component: StandardDetailPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
