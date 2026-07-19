import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

const initialState = {
  items: [],
  status: "pending",
  error: null,
};

// ===== FETCH CART FROM SERVER =====
export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (_, { rejectWithValue }) => {
    try {
      console.log("📥 [REDUX] fetchCart: Starting...");
      const res = await api.get("/cart");
      
      console.log("✅ [REDUX] fetchCart: Received response", {
        itemCount: res.data?.length || 0,
        items: res.data,
      });

      const items = res.data.map((c) => {
        const product = c.product;
        let price = product?.price || 0;
        if (c.color && product?.colors) {
          const colorObj = product.colors.find((col) => col.name === c.color);
          if (colorObj?.price) {
            price = colorObj.price;
          }
        }
        return {
          ...product,
          price,
          quantity: c.quantity,
          cartItemId: c._id,
          color: c.color,
          colorImage: c.colorImage,
        };
      });

      console.log("✅ [REDUX] fetchCart: Mapped items", { count: items.length });
      return items;
    } catch (err) {
      console.error("❌ [REDUX] fetchCart: Error", {
        error: err.message,
        response: err.response?.data,
      });
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// ===== ADD TO CART (SERVER) =====
export const addToCartAsync = createAsyncThunk(
  "cart/addToCart",
  async (
    { product, quantity = 1, color = "", colorImage = "" },
    { rejectWithValue }
  ) => {
    try {
      console.log("🛒 [REDUX] addToCartAsync: Dispatching", {
        productId: product._id,
        productName: product.name,
        quantity,
        color: color || "(no color)",
        colorImage: colorImage || "(no colorImage)",
      });

      const payload = {
        productId: product._id,
        quantity,
        color,
        colorImage,
      };

      console.log("📤 [REDUX] addToCartAsync: Sending to API", payload);

      const res = await api.post("/cart", payload);

      console.log("✅ [REDUX] addToCartAsync: Received response", res.data);

      const c = res.data;
      let price = c.product?.price || product.price || 0;
      if (c.color && c.product?.colors) {
        const colorObj = c.product.colors.find((col) => col.name === c.color);
        if (colorObj?.price) {
          price = colorObj.price;
        }
      }
      const mappedItem = {
        ...c.product,
        price,
        quantity: c.quantity,
        cartItemId: c._id,
        color: c.color,
        colorImage: c.colorImage,
      };

      console.log("✅ [REDUX] addToCartAsync: Mapped response", mappedItem);
      return mappedItem;
    } catch (err) {
      console.error("❌ [REDUX] addToCartAsync: Error", {
        error: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// ===== UPDATE QUANTITY =====
export const updateCartQuantity = createAsyncThunk(
  "cart/updateCartQuantity",
  async ({ cartItemId, quantity }, { rejectWithValue }) => {
    try {
      console.log("🔄 [REDUX] updateCartQuantity: Dispatching", {
        cartItemId,
        newQuantity: quantity,
      });

      const res = await api.patch(`/cart/${cartItemId}`, { quantity });

      console.log("✅ [REDUX] updateCartQuantity: Response received", res.data);

      const c = res.data;
      let price = c.product?.price || 0;
      if (c.color && c.product?.colors) {
        const colorObj = c.product.colors.find((col) => col.name === c.color);
        if (colorObj?.price) {
          price = colorObj.price;
        }
      }
      const mappedItem = {
        ...c.product,
        price,
        quantity: c.quantity,
        cartItemId: c._id,
        color: c.color,
        colorImage: c.colorImage,
      };

      console.log("✅ [REDUX] updateCartQuantity: Mapped", mappedItem);
      return mappedItem;
    } catch (err) {
      console.error("❌ [REDUX] updateCartQuantity: Error", {
        error: err.message,
        response: err.response?.data,
      });
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// ===== REMOVE FROM CART =====
export const removeFromCartAsync = createAsyncThunk(
  "cart/removeFromCart",
  async ({ cartItemId }, { rejectWithValue }) => {
    try {
      console.log("🗑️ [REDUX] removeFromCartAsync: Dispatching", { cartItemId });

      await api.delete(`/cart/${cartItemId}`);

      console.log("✅ [REDUX] removeFromCartAsync: Item removed");
      return cartItemId;
    } catch (err) {
      console.error("❌ [REDUX] removeFromCartAsync: Error", {
        error: err.message,
        response: err.response?.data,
      });
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCart(state) {
      console.log("🧹 [REDUX] clearCart: Clearing all items");
      state.items = [];
    },
    setCartItems(state, action) {
      console.log("📝 [REDUX] setCartItems: Setting", {
        count: action.payload?.length || 0,
      });
      state.items = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        console.log("⏳ [REDUX] fetchCart.pending");
        state.status = "loading";
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        console.log("✅ [REDUX] fetchCart.fulfilled", {
          itemCount: action.payload?.length || 0,
        });
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        console.error("❌ [REDUX] fetchCart.rejected", {
          error: action.payload,
        });
        state.status = "failed";
        state.error = action.payload;
      })

      .addCase(addToCartAsync.pending, (state) => {
        console.log("⏳ [REDUX] addToCartAsync.pending");
      })
      .addCase(addToCartAsync.fulfilled, (state, action) => {
        console.log("✅ [REDUX] addToCartAsync.fulfilled", {
          product: action.payload.name,
          quantity: action.payload.quantity,
        });

        const existing = state.items.find(
          (it) =>
            it._id === action.payload._id &&
            (it.color || "") === (action.payload.color || "")
        );

        if (existing) {
          console.log("📝 [REDUX] Updating existing item");
          existing.quantity = action.payload.quantity;
          existing.cartItemId = action.payload.cartItemId;
          existing.colorImage = action.payload.colorImage;
        } else {
          console.log("✨ [REDUX] Adding new item to cart");
          state.items.push(action.payload);
        }

        console.log("📊 [REDUX] Cart state after add", {
          totalItems: state.items.length,
        });
      })
      .addCase(addToCartAsync.rejected, (state, action) => {
        console.error("❌ [REDUX] addToCartAsync.rejected", {
          error: action.payload,
        });
        state.error = action.payload;
      })

      .addCase(updateCartQuantity.pending, (state) => {
        console.log("⏳ [REDUX] updateCartQuantity.pending");
      })
      .addCase(updateCartQuantity.fulfilled, (state, action) => {
        console.log("✅ [REDUX] updateCartQuantity.fulfilled");
        const idx = state.items.findIndex(
          (it) => it.cartItemId === action.payload.cartItemId
        );
        if (idx !== -1) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(updateCartQuantity.rejected, (state, action) => {
        console.error("❌ [REDUX] updateCartQuantity.rejected", {
          error: action.payload,
        });
        state.error = action.payload;
      })

      .addCase(removeFromCartAsync.pending, (state) => {
        console.log("⏳ [REDUX] removeFromCartAsync.pending");
      })
      .addCase(removeFromCartAsync.fulfilled, (state, action) => {
        console.log("✅ [REDUX] removeFromCartAsync.fulfilled");
        state.items = state.items.filter(
          (it) => it.cartItemId !== action.payload
        );
      })
      .addCase(removeFromCartAsync.rejected, (state, action) => {
        console.error("❌ [REDUX] removeFromCartAsync.rejected", {
          error: action.payload,
        });
        state.error = action.payload;
      });
  },
});

export const { clearCart, setCartItems } = cartSlice.actions;

export default cartSlice.reducer;
