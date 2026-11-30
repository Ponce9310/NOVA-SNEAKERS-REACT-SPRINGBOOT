import { Route, Routes } from "react-router-dom";
import { PERFILES_COMPRADORES, ROLES } from "../constants/shop.js";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Home from "../pages/Home.jsx";
import Catalog from "../pages/Catalog.jsx";
import ProductDetail from "../pages/ProductDetail.jsx";
import Cart from "../pages/Cart.jsx";
import Favorites from "../pages/Favorites.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Account from "../pages/Account.jsx";
import Checkout from "../pages/Checkout.jsx";
import Nosotros from "../pages/Nosotros.jsx";
import Contacto from "../pages/Contacto.jsx";
import Blog from "../pages/Blog.jsx";
import BlogDetail from "../pages/BlogDetail.jsx";
import Admin from "../pages/Admin.jsx";
import AdminOrderDetail from "../pages/AdminOrderDetail.jsx";
import NotFound from "../pages/NotFound.jsx";

const SOLO_ADMIN = [ROLES.administrador];

export default function AppRoutes({ shop }) {
  return <Routes>
    <Route path="/" element={<Home shop={shop} />} />
    <Route path="/productos" element={<Catalog shop={shop} />} />
    <Route path="/producto/:codigo" element={<ProductDetail shop={shop} />} />
    <Route path="/carrito" element={<ProtectedRoute roles={PERFILES_COMPRADORES}><Cart shop={shop} /></ProtectedRoute>} />
    <Route path="/favoritos" element={<Favorites shop={shop} />} />
    <Route path="/login" element={<Login shop={shop} />} />
    <Route path="/registro" element={<Register shop={shop} />} />
    <Route path="/cuenta" element={<ProtectedRoute><Account shop={shop} /></ProtectedRoute>} />
    <Route path="/checkout" element={<ProtectedRoute roles={PERFILES_COMPRADORES}><Checkout shop={shop} /></ProtectedRoute>} />
    <Route path="/nosotros" element={<Nosotros shop={shop} />} />
    <Route path="/contacto" element={<Contacto shop={shop} />} />
    <Route path="/blog" element={<Blog shop={shop} />} />
    <Route path="/blog/:articulo" element={<BlogDetail shop={shop} />} />
    <Route path="/admin" element={<ProtectedRoute roles={SOLO_ADMIN}><Admin shop={shop} section="Resumen" /></ProtectedRoute>} />
    <Route path="/admin/productos" element={<ProtectedRoute roles={SOLO_ADMIN}><Admin shop={shop} section="Productos" /></ProtectedRoute>} />
    <Route path="/admin/usuarios" element={<ProtectedRoute roles={SOLO_ADMIN}><Admin shop={shop} section="Usuarios" /></ProtectedRoute>} />
    <Route path="/admin/pedidos" element={<ProtectedRoute roles={SOLO_ADMIN}><Admin shop={shop} section="Pedidos" /></ProtectedRoute>} />
    <Route path="/admin/pedidos/:id" element={<ProtectedRoute roles={SOLO_ADMIN}><AdminOrderDetail shop={shop} /></ProtectedRoute>} />
    <Route path="*" element={<NotFound shop={shop} />} />
  </Routes>;
}
