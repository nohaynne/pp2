import { createContext, useEffect, useState, useContext } from "react";
import { supabase } from "../utils/supabase";
import { SessionContext } from "./SessionContext";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const { session } = useContext(SessionContext);

  const [cart, setCart] = useState([]);

  
  useEffect(() => {
    if (!session) {
      setCart([]);
      return;
    }

    async function loadUserCart() {
      const { data, error } = await supabase
        .from("cart")
        .select("*")
        .eq("user_id", session.user.id);

      if (!error) setCart(data);
    }

    loadUserCart();
  }, [session]);


  async function addToCart(product) {
    if (!session) return alert("Você precisa estar logado!");

    const existing = cart.find((item) => item.product_id === product.id);

    if (existing) {
      return updateQtyCart(product.id, existing.quantity + 1);
    }

    const { error } = await supabase.from("cart").insert({
      user_id: session.user.id,
      product_id: product.id,
      quantity: 1,
    });

    if (!error) {
      setCart([...cart, { user_id: session.user.id, product_id: product.id, quantity: 1 }]);
    }
  }

 
  async function updateQtyCart(productId, newQty) {
    const { error } = await supabase
      .from("cart")
      .update({ quantity: newQty })
      .eq("user_id", session.user.id)
      .eq("product_id", productId);

    if (!error) {
      setCart((prev) =>
        prev.map((item) =>
          item.product_id === productId ? { ...item, quantity: newQty } : item
        )
      );
    }
  }

 
  async function removeFromCart(productId) {
    await supabase
      .from("cart")
      .delete()
      .eq("user_id", session.user.id)
      .eq("product_id", productId);

    setCart(cart.filter((i) => i.product_id !== productId));
  }

 
  async function clearCart() {
    await supabase.from("cart").delete().eq("user_id", session.user.id);
    setCart([]);
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQtyCart,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
