import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthContext, AuthProvider } from "./context/AuthContext";
import AboutUs from "./pages/AboutUs";
import AdminAccount from "./pages/AdminAccount";
import AdminDashboard from './pages/AdminDashboard';
import AdminPayments from "./pages/AdminPayments";
import Artifacts from "./pages/Artifacts";
import Checkout from "./pages/Checkout";
import { Collectibles } from "./pages/Collectibles";
import Dashboard from "./pages/Dashboard";
import Faqs from "./pages/Faqs";
import ForgotPassword from "./pages/ForgotPassword";
import Furniture from "./pages/Furniture";
import Help from "./pages/Help";
import Jewelry from "./pages/Jewelry";
import { Login } from "./pages/Login";
import MyBids from "./pages/MyBids";
import OrderConfirmation from "./pages/OrderConfirmation";
import Paintings from "./pages/Paintings";
import PlaceBid from "./pages/PlaceBid";
import Privacy from "./pages/Privacy";
import Profile from "./pages/Profile";
import Receipt from "./pages/Receipt";
import { Register } from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import SellItem from "./pages/SellItem";
import Terms from "./pages/Terms";
import UpdateAuction from "./pages/UpdateAuction";
import VintageFashion from "./pages/VintageFashion";
import PaymentVerification from "./pages/paymentVerification";
import { BidProvider } from "./context/BidContext";


const PrivateRoute = ({ element }) => {
  const { user } = React.useContext(AuthContext);
  return user ? element : <Navigate to="/" />;
};

function App() {
  return (
    <AuthProvider>
      <BidProvider>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        {/* <Route path="/auctions" element={<Auctions />} /> */}
        <Route path="/collectibles" element={<Collectibles />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/dashboard" element={<PrivateRoute element={<Dashboard />} />} />
        <Route path="/sell-item" element={<SellItem />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="/Artifacts" element={<Artifacts />} />
        <Route path="/Jewelry" element={<Jewelry />} />
        <Route path="/Furniture" element={<Furniture />} />
        <Route path="/Vintage-Clothing" element={<VintageFashion />} />
        <Route path="/Paintings" element={<Paintings />} />
        <Route path="/place-bid" element={<PlaceBid />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin-account" element={<AdminAccount />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin/payments" element={<AdminPayments />} />
        <Route path="/update-auction/:id" element={<UpdateAuction />} />
        <Route path="/receipt" element={<Receipt />} />
        <Route path="/my-bids" element={<MyBids />} />
        <Route path="/help" element={<Help />} />
        <Route path="/faqs" element={<Faqs />} />
        <Route path="/AboutUs" element={<AboutUs />} />
        <Route path="/payment-verification" element={<PaymentVerification />} />
      </Routes>
      </BidProvider>
    </AuthProvider>
  );
}

export default App;
