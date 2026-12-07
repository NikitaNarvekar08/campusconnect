import { Route, Routes } from "react-router-dom";

import GuestRoute from "./components/GuestRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";
import ComingSoonPage from "./pages/ComingSoonPage";
import EditListingPage from "./pages/EditListingPage";
import ListingDetailPage from "./pages/ListingDetailPage";
import LoginPage from "./pages/LoginPage";
import MarketplacePage from "./pages/MarketplacePage";
import MyListingsPage from "./pages/MyListingsPage";
import NotFoundPage from "./pages/NotFoundPage";
import RegisterPage from "./pages/RegisterPage";
import SellPage from "./pages/SellPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<MarketplacePage />} />
        <Route path="listings/:id" element={<ListingDetailPage />} />

        <Route element={<GuestRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        <Route path="verify-email/:token" element={<VerifyEmailPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="sell" element={<SellPage />} />
          <Route path="listings/:id/edit" element={<EditListingPage />} />
          <Route path="my-listings" element={<MyListingsPage />} />
          <Route path="dashboard" element={<ComingSoonPage title="Dashboard" />} />
          <Route path="wishlist" element={<ComingSoonPage title="Wishlist" />} />
          <Route path="requests" element={<ComingSoonPage title="Requests" />} />
          <Route path="profile" element={<ComingSoonPage title="Profile" />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}